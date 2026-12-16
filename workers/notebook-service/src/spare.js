// The spare key: the service key, and the one thing in this service that
// opens anything (STUDY-DESK-ENCRYPTION.md, "The service's holder").
//
// Under the default a notebook has a service's holder: a holder whose record
// a device sealed, with HPKE, to the SERVICE KEY, a P-256 key pair whose
// private half is the Worker secret SERVICE_KEY_<sk>. With that secret the
// code here opens the record, and with the record the keyring sealed to the
// holder, which is the notebook's key.
//
// WHO MAY USE IT: NO PERSON (BVJ, 2026-11-26). THIS CODE OPENS A SPARE KEY
// IN THREE PLACES AND NO OTHER:
//
//   1. to check a service's holder as it is written or kept at a change of
//      key (needSpareKey, below), so that a spare key that would not open the
//      notebook is refused on the day it is made and not found out on the
//      day it is needed;
//   2. to hand the keyring to a session signed in to that same account,
//      sealed to that device's own key (src/handover.js); and
//   3. to move a holder's record to a new service key, when BVJ replaces the
//      service's secret (moveRecord, below, which the hourly run calls from
//      src/scheduled.js). It opens the record alone, under the old key,
//      writes the new key's id in it, and seals it to the new key. It reads
//      no keyring, and there is no request, so nothing is answered to anyone.
//      The record holds the holder's private key and one of the notebook's
//      keys (the anchor), so this is opening a spare key, and is counted.
//
// It never opens one of a notebook's own records (a reader's notes) or a
// card. What it opens is held in memory for as long as that one request, or
// that one record's move, takes; it is logged nowhere, stored nowhere (a
// moved record is stored only as it was, sealed, now to the new key), and
// answered to no one but, sealed, to the account's own session. DON'T ADD
// ANOTHER PLACE: no request, script, or tool that returns a reader's key or
// a reader's notes to anyone else, for support, for debugging, or for any
// other reason. A change here is a change to what /privacy tells readers,
// and BVJ's alone.
//
// The cryptography is the reference's (src/lib/desk-crypto.mjs:
// openServiceHolder, moveServiceHolderRecord, sealKeyring), written again
// here because this package imports nothing outside itself. test/spare.test.js
// holds it to the vectors' `serviceHolder` cases, word for word and check
// for check, and to the reference itself with keys made at random.
//
// HPKE is RFC 9180's base mode with DHKEM(P-256, HKDF-SHA256), HKDF-SHA256,
// and AES-256-GCM, single-shot, with an empty AAD ("Fixed choices").

import { refuse } from "./http.js";
import { base64urlBytes, fromBase64url, toBase64url } from "./check.js";

/** How long a session is new to the notebook after it first opens it. BVJ, 2026-11-29. */
export const NEW_DAYS = 7;

const LABEL_KEYRING = "lit-notebook/1 keyring";
const LABEL_SERVICE = "lit-notebook/1 service";
const LABEL_PROOF = "lit-notebook/1 proof";

const KEY_BYTES = 32;
const POINT_BYTES = 65;
const TAG_BYTES = 16;

/** Why a check failed, in the vectors' word, and which of the four checks it was. Never answered as it is. */
export class Failed extends Error {
  constructor(why, check) {
    super(why);
    this.why = why;
    if (check) this.check = check;
  }
}

/**
 * The deployment's own fault with its service key: a secret that isn't a
 * private key, a public half that isn't a point, the two not a pair, or a
 * stored holder that no longer passes the checks it passed when it was
 * written. Answered as "error" (500), never as the reader's mistake.
 * RUNBOOK.md, "The service key."
 */
export class SpareKeyFault extends Error {
  constructor(what) {
    super(what);
    this.name = "SpareKeyFault";
  }
}

const fail = (why) => {
  throw new Failed(why);
};

/** Stamps a failure with the number of the check it belongs to. */
async function atCheck(n, step) {
  try {
    return await step();
  } catch (error) {
    if (error instanceof Failed && !error.check) error.check = n;
    throw error;
  }
}

/* ── Bytes ──────────────────────────────────────────────────────────────── */

const encoder = new TextEncoder();
const utf8 = (text) => encoder.encode(text);
const EMPTY = new Uint8Array(0);
const ZERO_SALT = new Uint8Array(32);

function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** Compares two byte strings without stopping at the first difference. */
function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** The bytes a base64url text spells, read the one strict way, or null. */
const bytesOf = (text) => (base64urlBytes(text) >= 0 ? fromBase64url(text) : null);

/** Bytes as text; anything that isn't well-formed UTF-8 is `json`. A leading byte order mark is dropped, as every client drops one. */
function textOf(bytes) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return fail("json");
  }
}

/* ── P-256 ──────────────────────────────────────────────────────────────── */

const P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffffn;
const B = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn;
const N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n;

function big(bytes) {
  let hex = "";
  for (const b of bytes) hex += (b < 16 ? "0" : "") + b.toString(16);
  return BigInt("0x" + (hex || "0"));
}

/**
 * True for the 65-byte uncompressed form (04, x, y) of a point on P-256,
 * checked by hand before any platform call sees the bytes: the compressed
 * form, a coordinate at or past the field's size, and a point off the curve
 * are all refused.
 */
export function isPoint(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length !== POINT_BYTES || bytes[0] !== 4) return false;
  const x = big(bytes.subarray(1, 33));
  const y = big(bytes.subarray(33));
  if (x >= P || y >= P) return false;
  return (y * y) % P === (((x * x) % P) * x + (P - 3n) * x + B) % P;
}

/** True for a private key's 32-byte scalar: 1 or more, and less than the curve's order. */
function isScalar(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length !== KEY_BYTES) return false;
  const d = big(bytes);
  return d >= 1n && d < N;
}

/** True for the text of a public key a request carries: 65 bytes of base64url, a point on the curve. */
export const isPointText = (text) => {
  const bytes = base64urlBytes(text) === POINT_BYTES ? fromBase64url(text) : null;
  return bytes !== null && isPoint(bytes);
};

const jwkOf = (d, pub) => ({
  kty: "EC",
  crv: "P-256",
  d: toBase64url(d),
  x: toBase64url(pub.subarray(1, 33)),
  y: toBase64url(pub.subarray(33)),
});

const ECDH = { name: "ECDH", namedCurve: "P-256" };
const ECDSA = { name: "ECDSA", namedCurve: "P-256" };
const ECDSA_SHA256 = { name: "ECDSA", hash: "SHA-256" };

/** A key-agreement private key from its scalar and its public point, or null if the platform won't take the two. */
async function agreementKey(d, pub) {
  try {
    return await crypto.subtle.importKey("jwk", jwkOf(d, pub), ECDH, false, ["deriveBits"]);
  } catch {
    return null;
  }
}

/**
 * True when `pub` is the public half of the scalar `d`. WebCrypto can't work
 * a public key out from a private one, and a platform may import a
 * mismatched pair without a word, so the two are tried together: a signature
 * made with `d` that `pub` verifies. The signature never leaves this function.
 */
async function isPairOf(d, pub) {
  try {
    const signer = await crypto.subtle.importKey("jwk", jwkOf(d, pub), ECDSA, false, ["sign"]);
    const verifier = await crypto.subtle.importKey("raw", pub, ECDSA, false, ["verify"]);
    const message = utf8("lit-holder/1");
    return await crypto.subtle.verify(ECDSA_SHA256, verifier, await crypto.subtle.sign(ECDSA_SHA256, signer, message), message);
  } catch {
    return false;
  }
}

/** P-256 key agreement: the shared point's x coordinate. `theirs` has been checked to be a point. */
async function ecdh(mine, theirs) {
  const key = await crypto.subtle.importKey("raw", theirs, ECDH, false, []);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: key }, mine, 256));
}

/* ── HKDF and HPKE ──────────────────────────────────────────────────────── */

const hmacKey = (key) => crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
const hmac = async (key, bytes) => new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(key), bytes));

/** HKDF-Extract (RFC 5869). An empty salt is 32 zero bytes, which is what the RFC means by one. */
const extract = (salt, ikm) => hmac(salt.length ? salt : ZERO_SALT, ikm);

/** HKDF-Expand (RFC 5869). */
async function expand(prk, info, length) {
  const key = await hmacKey(prk);
  const out = new Uint8Array(length);
  let t = EMPTY;
  for (let i = 1, at = 0; at < length; i++) {
    t = new Uint8Array(await crypto.subtle.sign("HMAC", key, concat(t, info, Uint8Array.of(i))));
    out.set(t.subarray(0, Math.min(t.length, length - at)), at);
    at += t.length;
  }
  return out;
}

const HPKE_V1 = utf8("HPKE-v1");
const i2osp2 = (n) => Uint8Array.of(n >> 8, n & 0xff);
// DHKEM(P-256, HKDF-SHA256) is 0x0010, HKDF-SHA256 0x0001, AES-256-GCM 0x0002.
const KEM_SUITE = concat(utf8("KEM"), i2osp2(0x0010));
const HPKE_SUITE = concat(utf8("HPKE"), i2osp2(0x0010), i2osp2(0x0001), i2osp2(0x0002));

const labeledExtract = (suite, salt, label, ikm) => extract(salt, concat(HPKE_V1, suite, utf8(label), ikm));
const labeledExpand = (suite, prk, label, info, length) =>
  expand(prk, concat(i2osp2(length), HPKE_V1, suite, utf8(label), info), length);

/** RFC 9180, 4.1 and 5.1, base mode: the AEAD key and nonce for one seal. */
async function schedule(dh, enc, recipientPublic, info) {
  const eaePrk = await labeledExtract(KEM_SUITE, EMPTY, "eae_prk", dh);
  const shared = await labeledExpand(KEM_SUITE, eaePrk, "shared_secret", concat(enc, recipientPublic), 32);
  const pskIdHash = await labeledExtract(HPKE_SUITE, EMPTY, "psk_id_hash", EMPTY);
  const infoHash = await labeledExtract(HPKE_SUITE, EMPTY, "info_hash", utf8(info));
  const context = concat(Uint8Array.of(0), pskIdHash, infoHash);
  const secret = await labeledExtract(HPKE_SUITE, shared, "secret", EMPTY);
  return {
    key: await labeledExpand(HPKE_SUITE, secret, "key", context, KEY_BYTES),
    nonce: await labeledExpand(HPKE_SUITE, secret, "base_nonce", context, 12),
  };
}

const gcm = (key, usage) => crypto.subtle.importKey("raw", key, "AES-GCM", false, [usage]);
const gcmParams = (nonce) => ({ name: "AES-GCM", iv: nonce, additionalData: EMPTY, tagLength: 128 });

/**
 * HPKE's single-shot open. `recipient` is { key, public }: a key-agreement
 * private key and its public point. `point` when `enc` isn't on the curve,
 * `seal` when it doesn't open.
 */
async function hpkeOpen(recipient, sealed, info) {
  const enc = bytesOf(sealed?.enc);
  const ct = bytesOf(sealed?.ct);
  if (!enc || !isPoint(enc)) fail("point");
  if (!ct || ct.length < TAG_BYTES) fail("seal");
  const { key, nonce } = await schedule(await ecdh(recipient.key, enc), enc, recipient.public, info);
  try {
    return new Uint8Array(await crypto.subtle.decrypt(gcmParams(nonce), await gcm(key, "decrypt"), ct));
  } catch {
    return fail("seal");
  }
}

/**
 * HPKE's single-shot seal to a public point: { enc, ct } as bytes. A fresh
 * sender key each time; `ephemeral` ({ d, public } as bytes) fixes it for a
 * test against the vectors, and nothing else passes one.
 */
async function hpkeSeal(recipientPublic, info, plaintext, ephemeral) {
  let mine;
  let enc;
  if (ephemeral) {
    mine = await agreementKey(ephemeral.d, ephemeral.public);
    enc = ephemeral.public;
  } else {
    const pair = await crypto.subtle.generateKey(ECDH, true, ["deriveBits"]);
    mine = pair.privateKey;
    enc = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  }
  const { key, nonce } = await schedule(await ecdh(mine, recipientPublic), enc, recipientPublic, info);
  const ct = new Uint8Array(await crypto.subtle.encrypt(gcmParams(nonce), await gcm(key, "encrypt"), plaintext));
  return { enc, ct };
}

/* ── JSON, as every client reads it ─────────────────────────────────────── */

const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const LONE_SURROGATE = /[\uD800-\uDFFF]/u;

/** JSON text as an object, or `json`: not JSON, not an object, or a lone surrogate in any string of it. */
function parseObject(text) {
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return fail("json");
  }
  if (!isObject(value)) fail("json");
  const pending = [value];
  while (pending.length) {
    const v = pending.pop();
    if (typeof v === "string") {
      if (LONE_SURROGATE.test(v)) fail("json");
    } else if (typeof v === "object" && v !== null) {
      for (const key of Object.keys(v)) {
        if (LONE_SURROGATE.test(key)) fail("json");
        pending.push(v[key]);
      }
    }
  }
  return value;
}

const isId = (n) => Number.isSafeInteger(n) && n >= 1;

/**
 * A keyring's own checks ("The keyring"): a `lit` or `v` this version
 * doesn't know (`version`), kids that aren't exactly 1 to `current`, each
 * once (`kids`), and a key that isn't 32 bytes (`keySize`). Returns
 * { notebook, current, keys: Map from kid to bytes }.
 */
function readKeyring(bytes) {
  const raw = parseObject(textOf(bytes));
  if (raw.lit !== "keyring" || raw.v !== 1) fail("version");
  if (typeof raw.notebook !== "string" || !raw.notebook || raw.notebook.includes("\n")) fail("json");
  if (!isId(raw.current) || !Array.isArray(raw.keys)) fail("kids");
  if (raw.keys.length !== raw.current) fail("kids");
  const keys = new Map();
  for (const entry of raw.keys) {
    const kid = entry?.kid;
    if (!isId(kid) || kid > raw.current || keys.has(kid)) fail("kids");
    const key = bytesOf(entry.key);
    if (!key || key.length !== KEY_BYTES) fail("keySize");
    keys.set(kid, key);
  }
  return { notebook: raw.notebook, current: raw.current, keys };
}

/**
 * Check 2: the record is what it should be. In order: `lit`, `v`, `kind`,
 * and the id it is stored or was sent under (`record`); the account's
 * notebook (`notebook`); the service key that opened it (`record`); the
 * shapes of its keys, and that its `public` is its `d`'s own (`record`).
 * Nothing outside the record names its holder, since the seal's AAD is
 * empty, so this is what ties a record to its id.
 */
async function readRecord(text, { id, notebook, sk }) {
  const record = parseObject(text);
  if (record.lit !== "holder" || record.v !== 1 || record.kind !== "service" || record.id !== id) fail("record");
  if (record.notebook !== notebook) fail("notebook");
  if (!isId(sk) || record.sk !== sk) fail("record");
  const d = bytesOf(record.d);
  const anchorKey = bytesOf(record.anchor?.key);
  const pub = bytesOf(record.public);
  const anchorKid = record.anchor?.kid;
  if (!d || !anchorKey || !pub) fail("record");
  if (!isScalar(d) || !isPoint(pub) || anchorKey.length !== KEY_BYTES || !isId(anchorKid)) fail("record");
  if (!(await isPairOf(d, pub))) fail("record");
  const key = await agreementKey(d, pub);
  if (!key) fail("record");
  return { key: { key, public: pub }, anchor: { kid: anchorKid, key: anchorKey } };
}

/** The key proof for a notebook key: HKDF-SHA-256, a salt of 32 zero bytes, the label "lit-notebook/1 proof". */
const keyProof = async (notebookKey) => expand(await extract(ZERO_SALT, notebookKey), utf8(LABEL_PROOF), KEY_BYTES);

/**
 * The service's four checks of its own holder, in order, stopping at the
 * first that fails (the Failed's `check` says which, and `why` is the
 * vectors' word):
 *
 *   1. The record opens under the service key its `sk` names.
 *   2. The record is what it should be (readRecord, above).
 *   3. The keyring sealed to the holder opens with the record's private key
 *      and passes the keyring's own checks; it names the record's notebook
 *      (`notebook`); and its `current` is `kid` (`currentKid`).
 *   4. The keyring holds the anchor's key, the same kid with the same bytes
 *      (`anchor`), and the proof made from its current key hashes to
 *      `proofHash` (`proof`).
 *
 * `serviceKey` is what loadServiceKey gives. `record` and `keyring` are
 * { enc, ct } as base64url text; `proofHash` is base64url text too.
 * Returns { keyring }: the keyring's own bytes, exactly as the device sealed
 * them. THEY ARE THE NOTEBOOK'S KEY. The caller seals them to the asking
 * device or drops them, and stores and logs none of it.
 */
export async function openSpareKey({ serviceKey, id, notebook, kid, proofHash, record, keyring }) {
  const text = await atCheck(1, async () => textOf(await hpkeOpen(serviceKey, record, LABEL_SERVICE)));
  const holder = await atCheck(2, () => readRecord(text, { id, notebook, sk: serviceKey.sk }));
  const opened = await atCheck(3, async () => {
    const bytes = await hpkeOpen(holder.key, keyring, LABEL_KEYRING);
    const read = readKeyring(bytes);
    if (read.notebook !== notebook) fail("notebook");
    if (read.current !== kid) fail("currentKid");
    return { bytes, read };
  });
  await atCheck(4, async () => {
    const theirs = opened.read.keys.get(holder.anchor.kid);
    if (!theirs || !sameBytes(theirs, holder.anchor.key)) fail("anchor");
    const made = new Uint8Array(await crypto.subtle.digest("SHA-256", await keyProof(opened.read.keys.get(opened.read.current))));
    // A hash of another length, or one that isn't bytes, is a hash this key doesn't make.
    const given = bytesOf(proofHash);
    if (!given || !sameBytes(made, given)) fail("proof");
  });
  return { keyring: opened.bytes };
}

/**
 * The four checks, for a request that carries a service's holder or keeps
 * one at a change of key, made BEFORE ANYTHING IS STORED. Refuses the whole
 * request, by a rule a client can act on:
 *
 *   service_key     a holder sent now whose `sk` isn't the service's current
 *                   key (or the deployment has none). The body carries
 *                   `serviceKey`, so the device can seal again at once.
 *   service_holder  a check failed; `check` is its number, 1 to 4.
 *
 * `holder` is { id, sk, record: { enc, ct }, keyring: { enc, ct } }.
 * `sent` is true for a holder the request brings (setup, POST /holders, a
 * change of key's `newHolders`), and false for a stored one being kept,
 * whose record is opened under the key it names. `kid` is the kid the
 * request is sealed under (at a change of key, the next one), and
 * `proofHash` the hash the request carries or the service holds.
 *
 * The keyring it opens is dropped here: the notebook's key goes no further.
 */
export async function needSpareKey(env, { holder, notebook, kid, proofHash, sent }) {
  if (sent) {
    const current = currentServiceKey(env);
    if (!current || holder.sk !== current.sk) refuse(422, "not_allowed", { rule: "service_key", serviceKey: current });
  }
  const serviceKey = await loadServiceKey(env, holder.sk);
  // A kept holder whose key the deployment doesn't hold is dead, and the caller never brings one here.
  if (!serviceKey) throw new SpareKeyFault("no secret for a service key that was just named");
  try {
    await openSpareKey({ serviceKey, id: holder.id, notebook, kid, proofHash, record: holder.record, keyring: holder.keyring });
  } catch (error) {
    if (error instanceof Failed) refuse(422, "not_allowed", { rule: "service_holder", check: error.check });
    throw error;
  }
}

/**
 * Seals a keyring's bytes to a device's public key, as any sealed keyring
 * is: HPKE, the label "lit-notebook/1 keyring", an empty AAD. `publicText`
 * has been checked to be a point (isPointText). Returns { enc, ct } as text.
 */
export async function sealKeyringTo(publicText, keyringBytes) {
  const sealed = await hpkeSeal(fromBase64url(publicText), LABEL_KEYRING, keyringBytes);
  return { enc: toBase64url(sealed.enc), ct: toBase64url(sealed.ct) };
}

/* ── Replacing the service key ──────────────────────────────────────────── */

const JSON_SPACE = " \t\n\r";

/**
 * The text of a JSON object with the value of each top-level member named
 * `name` written as `value` (JSON text), and no other character changed: not
 * the order of its members, the spelling of a number or a string, or its
 * white space. `text` has already parsed as a JSON object, so its grammar is
 * known to be good, and only the outermost object's own members are read.
 */
function withTopLevelMember(text, name, value) {
  const n = text.length;
  const space = (i) => {
    while (i < n && JSON_SPACE.includes(text[i])) i++;
    return i;
  };
  // text[i] opens a string; the answer is the index after its closing quote.
  const stringEnd = (i) => {
    for (i++; i < n && text[i] !== '"'; i++) if (text[i] === "\\") i++;
    return i + 1;
  };
  // text[i] begins a value; the answer is the index after it.
  const valueEnd = (i) => {
    if (text[i] === '"') return stringEnd(i);
    if (text[i] !== "{" && text[i] !== "[") {
      while (i < n && !",}]".includes(text[i]) && !JSON_SPACE.includes(text[i])) i++;
      return i;
    }
    for (let depth = 0; i < n; i++) {
      const ch = text[i];
      if (ch === '"') i = stringEnd(i) - 1;
      else if (ch === "{" || ch === "[") depth++;
      else if ((ch === "}" || ch === "]") && --depth === 0) return i + 1;
    }
    return n;
  };
  let out = "";
  let kept = 0;
  let i = space(space(0) + 1);
  while (i < n && text[i] !== "}") {
    const keyEnd = stringEnd(i);
    const key = JSON.parse(text.slice(i, keyEnd));
    i = space(space(keyEnd) + 1);
    const end = valueEnd(i);
    if (key === name) {
      out += text.slice(kept, i) + value;
      kept = end;
    }
    i = space(end);
    if (text[i] === ",") i = space(i + 1);
  }
  return out + text.slice(kept);
}

/**
 * Moves a holder's record from one service key to the next ("Replacing the
 * service key"): { sk, enc, ct }, the two as text. The record names the key
 * it is sealed to, so it is opened under `from` and checked as at check 2,
 * the digits of its `sk` become `to.sk` IN THE RECORD'S OWN TEXT, no other
 * byte of it changes, and the result is sealed to `to`. The record is never
 * read as JSON and written again, which would be this service's spelling of
 * a client's record. No card and no keyring is touched.
 *
 * `from` and `to` are what loadServiceKey gives. `text` is in the answer for
 * the tests alone.
 */
export async function moveRecord({ from, to, id, notebook, record, ephemeral }) {
  const text = textOf(await hpkeOpen(from, record, LABEL_SERVICE));
  await readRecord(text, { id, notebook, sk: from.sk });
  const moved = withTopLevelMember(text, "sk", String(to.sk));
  // What is about to be sealed is read once more: it must be a service's holder's record that names the new key.
  const again = parseObject(moved);
  if (again.lit !== "holder" || again.kind !== "service" || again.sk !== to.sk) fail("record");
  const sealed = await hpkeSeal(to.public, LABEL_SERVICE, utf8(moved), ephemeral);
  return { sk: to.sk, text: moved, enc: toBase64url(sealed.enc), ct: toBase64url(sealed.ct) };
}

/* ── The service key, from the deployment's configuration ───────────────── */

const secretOf = (env, sk) => env[`SERVICE_KEY_${sk}`];
const publicOf = (env, sk) => env[`SERVICE_KEY_PUBLIC_${sk}`];

/** True when the deployment holds a secret for service key `sk`. A holder sealed to a key it doesn't hold is dead. */
export const holdsServiceKey = (env, sk) => isId(sk) && typeof secretOf(env, sk) === "string" && secretOf(env, sk) !== "";

/**
 * The service's current key, as `GET /account` answers it: { sk, public },
 * the public half as text. Null where the deployment names none
 * (SERVICE_KEY_CURRENT), holds no secret for it, or has no public half for
 * it that is a point: there a notebook can't be at the default.
 */
export function currentServiceKey(env) {
  const named = String(env.SERVICE_KEY_CURRENT ?? "");
  if (!/^[1-9][0-9]{0,8}$/.test(named)) return null;
  const sk = Number(named);
  const pub = publicOf(env, sk);
  if (!holdsServiceKey(env, sk) || !isPointText(pub)) return null;
  return { sk, public: pub };
}

// One read of a key for each `env`, which lasts as long as its isolate: the
// private half imported so that it can't be read back out, and the pair
// checked. Keyed by the env object, so nothing outlives the secret it came from.
const loaded = new WeakMap();

/**
 * Service key `sk`, ready to open with: { sk, key, public }, or null where
 * the deployment holds no secret for it (its holders are dead). Throws
 * SpareKeyFault where it holds one that can't be used: a secret that isn't a
 * private scalar, a public half that isn't a point, or the two not a pair.
 */
export function loadServiceKey(env, sk) {
  if (!holdsServiceKey(env, sk)) return Promise.resolve(null);
  let keys = loaded.get(env);
  if (!keys) loaded.set(env, (keys = new Map()));
  if (!keys.has(sk)) keys.set(sk, importServiceKey(env, sk));
  return keys.get(sk);
}

async function importServiceKey(env, sk) {
  const d = bytesOf(secretOf(env, sk));
  const pub = bytesOf(publicOf(env, sk));
  if (!d || !isScalar(d)) throw new SpareKeyFault("a service key's secret is not a private key");
  if (!pub || !isPoint(pub)) throw new SpareKeyFault("a service key's public half is not a point");
  if (!(await isPairOf(d, pub))) throw new SpareKeyFault("a service key's secret is not its public half's");
  const key = await agreementKey(d, pub);
  if (!key) throw new SpareKeyFault("a service key's secret is not a private key");
  return { sk, key, public: pub };
}
