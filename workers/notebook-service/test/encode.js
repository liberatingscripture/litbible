// The encoders the test kits share, and the Android app's names: what
// test/authenticator.js (passkeys) and test/attest-kit.js (the apps'
// attestation) both write. NOTHING HERE IMPORTS THE SERVICE, on purpose: a
// test that puts a stand-in in the place of one of its modules (vi.mock)
// builds the stand-in from here, and would otherwise load the real module
// first.

const utf8 = (text) => new TextEncoder().encode(text);

/** The Android app's origins, as wrangler.jsonc lists them. */
export const ANDROID_ORIGINS = [
  "android:apk-key-hash:i0jYJmPpHB9l29QmwXak-oP4_MisDdoXizByqeH510k",
  "android:apk-key-hash:1fwRSSnQjSYWhPzTsioZe2Wjm838nZnc6GVT8PMwlEU",
];

export const FLAGS = { UP: 0x01, UV: 0x04, BE: 0x08, BS: 0x10, AT: 0x40, ED: 0x80 };

export function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/* ── CBOR, as an authenticator writes it ────────────────────────────────── */

function head(major, n) {
  if (n < 24) return Uint8Array.of((major << 5) | n);
  if (n < 0x100) return Uint8Array.of((major << 5) | 24, n);
  if (n < 0x10000) return Uint8Array.of((major << 5) | 25, n >> 8, n & 0xff);
  return Uint8Array.of((major << 5) | 26, (n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff);
}

/** Encodes whole numbers, byte strings, text, arrays, Maps, true, false, and null. */
export function cbor(value) {
  if (typeof value === "number") return value >= 0 ? head(0, value) : head(1, -1 - value);
  if (value instanceof Uint8Array) return concat(head(2, value.length), value);
  if (typeof value === "string") return concat(head(3, utf8(value).length), utf8(value));
  if (Array.isArray(value)) return concat(head(4, value.length), ...value.map(cbor));
  if (value instanceof Map) return concat(head(5, value.size), ...[...value].flatMap(([k, v]) => [cbor(k), cbor(v)]));
  if (value === false) return Uint8Array.of(0xf4);
  if (value === true) return Uint8Array.of(0xf5);
  if (value === null) return Uint8Array.of(0xf6);
  throw new Error("cbor: not a value this encoder writes");
}

/* ── ASN.1, as an ECDSA signature is carried ────────────────────────────── */

/** An ECDSA signature (r and s end to end, 32 bytes each for P-256 and 48 for P-384) in the ASN.1 form a passkey and a certificate carry. */
export function derSignature(raw) {
  const integer = (bytes) => {
    let at = 0;
    while (at < bytes.length - 1 && bytes[at] === 0) at++;
    let value = bytes.subarray(at);
    if (value[0] & 0x80) value = concat(Uint8Array.of(0), value);
    return concat(Uint8Array.of(0x02, value.length), value);
  };
  const half = raw.length / 2;
  const body = concat(integer(raw.subarray(0, half)), integer(raw.subarray(half)));
  return concat(Uint8Array.of(0x30, body.length), body);
}
