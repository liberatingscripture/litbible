// The two ways checking an app's attestation can end other than well. Both
// verifiers throw them (src/app-attest.js, src/play-integrity.js), and
// src/attestation.js turns them into what a client is told.

/** An attestation failed a check. `reason` is the word a client is told. */
export class AttestationRefused extends Error {
  constructor(reason) {
    super(reason);
    this.reason = reason;
  }
}

/**
 * The deployment's own setting is broken, whatever the app sent: an App ID in
 * the wrong form, a key that won't import. Never caught, so a client is told
 * `error` (500) and the log holds this name and nothing else (src/index.js).
 * `setting` is the setting's name; its value is never put here.
 */
export class AttestationSettingBroken extends Error {
  constructor(setting) {
    super(`${setting} is not in the form it must have`);
    this.name = "AttestationSettingBroken";
    this.setting = setting;
  }
}
