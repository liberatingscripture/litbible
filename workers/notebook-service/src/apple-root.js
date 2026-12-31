// Apple App Attestation Root CA, the one certificate App Attest's chain is
// checked against (src/app-attest.js).
//
// From Apple's certificate authority page
// (https://www.apple.com/certificateauthority/Apple_App_Attestation_Root_CA.pem),
// copied 2026-12-30: a P-384 key, good from 2020-03-18 to 2045-03-15. Its
// SHA-256 fingerprint is
//
//   1C:B9:82:3B:A2:8B:A6:AD:2D:33:A0:06:94:1D:E2:AE:
//   4F:51:3E:F1:D4:E8:31:B9:F7:E0:FA:7B:62:42:C9:32
//
// and test/app-attest.test.js holds the bytes below to it. Public, and never
// a setting: a root that a variable could replace would be a way to switch
// the check off. It is in a file of its own so that a test can put a root it
// made in its place, which no deployment can.

/** The certificate, as the base64 of its DER. */
export const APPLE_APP_ATTEST_ROOT =
  "MIICITCCAaegAwIBAgIQC/O+DvHN0uD7jG5yH2IXmDAKBggqhkjOPQQDAzBSMSYwJAYDVQQDDB1B" +
  "cHBsZSBBcHAgQXR0ZXN0YXRpb24gUm9vdCBDQTETMBEGA1UECgwKQXBwbGUgSW5jLjETMBEGA1UE" +
  "CAwKQ2FsaWZvcm5pYTAeFw0yMDAzMTgxODMyNTNaFw00NTAzMTUwMDAwMDBaMFIxJjAkBgNVBAMM" +
  "HUFwcGxlIEFwcCBBdHRlc3RhdGlvbiBSb290IENBMRMwEQYDVQQKDApBcHBsZSBJbmMuMRMwEQYD" +
  "VQQIDApDYWxpZm9ybmlhMHYwEAYHKoZIzj0CAQYFK4EEACIDYgAERTHhmLW07ATaFQIEVwTtT4dy" +
  "ctdhNbJhFs/Ii2FdCgAHGbpphY3+d8qjuDngIN3WVhQUBHAoMeQ/cLiP1sOUtgjqK9auYen1mMEv" +
  "Rq9Sk3Jm5X8U62H+xTD3FE9TgS41o0IwQDAPBgNVHRMBAf8EBTADAQH/MB0GA1UdDgQWBBSskRBT" +
  "M72+aEH/pwyp5frq5eWKoTAOBgNVHQ8BAf8EBAMCAQYwCgYIKoZIzj0EAwMDaAAwZQIwQgFGnByv" +
  "siVbpTKwSga0kP0e8EeDS4+sQmTvb7vn53O5+FRXgeLhpJ06ysC5PrOyAjEAp5U4xDgEgllF7En3" +
  "VcE3iexZZtKeYnpqtijVoyFraWVIyd/dganmrduC1bmTBGwD";
