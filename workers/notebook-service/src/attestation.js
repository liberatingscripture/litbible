// The apps prove they are the apps (STUDY-DESK-ENCRYPTION.md, the section of
// that name; "Still open," 86 and 161 to 172).
//
// Turnstile guards the website's door to a new account, and only a browser
// can answer it, so a request with no `Origin` was never checked: a program
// could make accounts by the thousand by leaving the header off
// (src/turnstile.js). This is the other door's guard. The iOS app sends an
// App Attest object (src/app-attest.js), and the Android app a Play Integrity
// token (src/play-integrity.js), each made over the challenge the new passkey
// signs. A program on a computer can make neither.
//
// OFF UNTIL IT IS CONFIGURED, IN TWO STEPS.
//
//   1. A deployment checks a member once it has what checking it takes:
//        appAttest       APP_ATTEST_APP_ID
//        playIntegrity   PLAY_INTEGRITY_PACKAGE, and the two secrets
//                        PLAY_INTEGRITY_DECRYPTION_KEY and
//                        PLAY_INTEGRITY_VERIFICATION_KEY
//      From then on GET /sign-in names it under `attest`, and one that is
//      sent is checked. A member the deployment doesn't check is ignored, as
//      an unknown member is, so an app may send its own before then.
//   2. ATTESTATION_REQUIRED = "on" makes an app's new passkey account carry
//      one that passes. Until then an app that sends nothing is answered as
//      it always was. Production takes it in the change that opens accounts,
//      and the preview never does (test/config.test.js holds both).
//
// ONLY A NEW PASSKEY ACCOUNT IS ASKED FOR IT, and only one begun by an app:
// one whose challenge was made for a request with no `Origin`. That is kept
// with the challenge, so what the second request's own headers say changes
// nothing (src/signin.js).
//
// Nothing of a proof is kept or logged, and no one is asked about it.

import { bad, notAllowed, refuse } from "./http.js";
import { LIMITS, fromBase64url, needBytesWithin } from "./check.js";
import { checkAppAttest } from "./app-attest.js";
import { checkPlayIntegrity } from "./play-integrity.js";
import { AttestationRefused } from "./attestation-errors.js";

const set = (value) => typeof value === "string" && value.trim() !== "";

/** What both apps make their proof over begins with this (the spec's "Labels"). */
const LABEL = "lit-attest/1";

/** The request's hash: SHA-256 of the label, a line feed, and the challenge's text exactly as the options gave it. */
export async function requestHash(challenge) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${LABEL}\n${challenge}`)));
}

/** A development build's proof, and Play Console's test responses, pass on the preview alone. */
const development = (env) => env.ENVIRONMENT === "preview";

/** The two members, in the order GET /sign-in names them: when the deployment checks it, its form, and its check. */
const MEMBERS = {
  appAttest: {
    on: (env) => set(env.APP_ATTEST_APP_ID),
    form: (value) => needBytesWithin(value, "appAttest", 1, LIMITS.attestationBytes),
    check: (env, value, hash) =>
      checkAppAttest({ object: fromBase64url(value), hash, appId: env.APP_ATTEST_APP_ID.trim(), development: development(env), at: Date.now() }),
  },
  playIntegrity: {
    on: (env) => set(env.PLAY_INTEGRITY_PACKAGE) && set(env.PLAY_INTEGRITY_DECRYPTION_KEY) && set(env.PLAY_INTEGRITY_VERIFICATION_KEY),
    form: (value) =>
      typeof value === "string" && value.length <= LIMITS.integrityTokenChars && /^[A-Za-z0-9_.-]+$/.test(value) ? value : bad("playIntegrity"),
    check: (env, value, hash) =>
      checkPlayIntegrity({
        token: value,
        hash,
        packageName: env.PLAY_INTEGRITY_PACKAGE.trim(),
        decryptionKey: env.PLAY_INTEGRITY_DECRYPTION_KEY,
        verificationKey: env.PLAY_INTEGRITY_VERIFICATION_KEY,
        origins: env.PASSKEY_ORIGINS,
        development: development(env),
        at: Date.now(),
      }),
  },
};

/** The members this deployment checks. */
const checked = (env) => Object.keys(MEMBERS).filter((name) => MEMBERS[name].on(env));

/** Whether an app's new passkey account must carry a proof that passes. */
export const attestationRequired = (env) => set(env.ATTESTATION_REQUIRED) && env.ATTESTATION_REQUIRED.trim() === "on";

/** What GET /sign-in says of it: which members are checked and whether an app needs one, or null where none is. */
export function attestOut(env) {
  const names = checked(env);
  return names.length ? { with: names, required: attestationRequired(env) } : null;
}

/**
 * The proof a request carries, in the form it must have: { member, value },
 * or null where it carries none this deployment checks. A member that is null
 * is one left out. Of the two, at most one.
 */
export function needAttestation(env, body) {
  const carried = checked(env).filter((name) => body[name] !== undefined && body[name] !== null);
  if (carried.length > 1) bad("body");
  if (carried.length === 0) return null;
  const [member] = carried;
  return { member, value: MEMBERS[member].form(body[member]) };
}

/**
 * The last check before an account is written. `proof` is what
 * needAttestation() returned, `challenge` the challenge's text, and `app`
 * whether the challenge was made for an app.
 *
 * With no proof: refused where the challenge is an app's and the deployment
 * requires one, and otherwise nothing to do. A deployment that requires a
 * proof and checks neither kind therefore refuses every app, never lets one
 * by. With a proof: it is checked, required or not.
 */
export async function checkAttestation(env, { proof, challenge, app }) {
  if (!proof) {
    if (app && attestationRequired(env)) notAllowed("attestation");
    return;
  }
  try {
    await MEMBERS[proof.member].check(env, proof.value, await requestHash(challenge));
  } catch (error) {
    if (error instanceof AttestationRefused) refuse(403, "attestation_refused", { reason: error.reason });
    throw error;
  }
}
