// Every refusal of the Play Integrity check (src/play-integrity.js), one
// change at a time, over verdicts signed and sealed here as Google signs and
// seals them (test/attest-kit.js), with keys made here.
//
// WHAT NO TEST HERE CAN SHOW: that a real token opens. Google's key and the
// envelope's exact spelling are met for the first time when Play Console's
// two keys are set on the preview and the Android app makes an account there
// (README, "The apps' attestation"). The Android app's sample, when it comes,
// is a verdict already opened, so it holds the reading of a verdict to
// Google's own bytes and not the opening of a token.
import { describe, expect, it } from "vitest";
import samplesText from "./fixtures/attestation-samples.json?raw";
import { AttestationRefused, AttestationSettingBroken } from "../src/attestation-errors.js";
import { checkPlayIntegrity } from "../src/play-integrity.js";
import { DIGESTS, PACKAGE, b64url, goodVerdict, playConsole, playToken, requestHash } from "./attest-kit.js";
import { ANDROID_ORIGINS } from "./encode.js";

const samples = JSON.parse(samplesText);
const HASH = await requestHash(samples.challenge);
const play = await playConsole();
const other = await playConsole();
const MINUTE = 60 * 1000;

const given = (token, more = {}) => ({
  token,
  hash: HASH,
  packageName: PACKAGE,
  decryptionKey: play.settings.PLAY_INTEGRITY_DECRYPTION_KEY,
  verificationKey: play.settings.PLAY_INTEGRITY_VERIFICATION_KEY,
  origins: ["https://litbible.net", ...ANDROID_ORIGINS].join(","),
  development: false,
  at: Date.now(),
  ...more,
});

/** The word a token is refused with, or "passed". `more` changes what the service was told. */
const answer = async (token, more) => {
  try {
    await checkPlayIntegrity(given(token, more));
    return "passed";
  } catch (error) {
    if (error instanceof AttestationRefused) return error.reason;
    throw error;
  }
};
/** The answer to a good verdict with one change made to it. */
const changed = async (change, more) => {
  const verdict = goodVerdict(HASH);
  change(verdict);
  return answer(await playToken(play, verdict), more);
};

describe("a good verdict", () => {
  it("passes, in production and on the preview", async () => {
    const token = await playToken(play, goodVerdict(HASH));
    expect(await answer(token)).toBe("passed");
    expect(await answer(token, { development: true })).toBe("passed");
  });

  it("passes with the nonce padded, and with the certificate's digest padded", async () => {
    expect(await changed((v) => (v.requestDetails.nonce += "="))).toBe("passed");
    expect(await changed((v) => (v.appIntegrity.certificateSha256Digest = [`${DIGESTS[0]}=`]))).toBe("passed");
  });

  it("passes for either of the app's two certificates, and for one of them beside another", async () => {
    expect(await changed((v) => (v.appIntegrity.certificateSha256Digest = [DIGESTS[1]]))).toBe("passed");
    expect(await changed((v) => (v.appIntegrity.certificateSha256Digest = [b64url(new Uint8Array(32)), DIGESTS[1]]))).toBe("passed");
  });

  it("passes with more labels than the one asked for, and with a time written as a number", async () => {
    expect(await changed((v) => v.deviceIntegrity.deviceRecognitionVerdict.unshift("MEETS_BASIC_INTEGRITY", "MEETS_STRONG_INTEGRITY"))).toBe("passed");
    expect(await changed((v) => (v.requestDetails.timestampMillis = Date.now()))).toBe("passed");
  });

  it("passes whatever the license says, or with none: it is not read", async () => {
    for (const verdict of ["UNLICENSED", "UNEVALUATED"]) expect(await changed((v) => (v.accountDetails.appLicensingVerdict = verdict))).toBe("passed");
    expect(await changed((v) => delete v.accountDetails)).toBe("passed");
  });

  it("opens with keys whose files broke their lines", async () => {
    const broken = (text) => ` ${text.replace(/(.{20})/g, "$1\r\n")}\n`;
    const token = await playToken(play, goodVerdict(HASH));
    expect(
      await answer(token, { decryptionKey: broken(play.settings.PLAY_INTEGRITY_DECRYPTION_KEY), verificationKey: broken(play.settings.PLAY_INTEGRITY_VERIFICATION_KEY) }),
    ).toBe("passed");
  });
});

describe('refused "form": a token that doesn\'t open, or isn\'t signed', () => {
  const verdict = () => goodVerdict(HASH);
  const flip = (text) => (text[0] === "A" ? "B" : "A") + text.slice(1);
  for (const [what, o] of [
    ["one sealed to another deployment's key", { sealWith: other.seal }],
    ["one signed with another key", { signWith: other.sign }],
    ["one with another algorithm for its key", { header: { alg: "dir" } }],
    ["one with another algorithm for its text", { header: { enc: "A128GCM" } }],
    ["one that says it is compressed", { header: { zip: "DEF" } }],
    ["one that says more must be understood", { header: { crit: ["exp"] } }],
    ["one signed with no algorithm", { signedHeader: { alg: "none" } }],
    ["one signed with a shared secret's algorithm", { signedHeader: { alg: "HS256" } }],
    ["one whose signature says more must be understood", { signedHeader: { crit: ["b64"], b64: false } }],
    ["one with an empty signature", { signature: new Uint8Array(0) }],
    ["one with a signature of zeros", { signature: new Uint8Array(64) }],
    ["one with a signature in the other form", { signature: new Uint8Array(70).fill(0x30) }],
    ["a verdict that is a list", { payload: b64url(new TextEncoder().encode("[]")) }],
    ["a verdict that is not JSON", { payload: b64url(new TextEncoder().encode("{verdict}")) }],
    ["a verdict that is not text", { payload: b64url(Uint8Array.of(0xff, 0xfe, 0xfd)) }],
    ["an envelope with nothing signed in it", { sealed: "{}" }],
    // The same two members in the other order: the seal covers the header as it is spelled.
    ["a header spelled another way", { parts: ([, ...rest]) => [b64url(new TextEncoder().encode('{"enc":"A256GCM","alg":"A256KW"}')), ...rest] }],
    ["an altered key", { parts: ([h, k, ...rest]) => [h, flip(k), ...rest] }],
    ["an altered start", { parts: ([h, k, iv, ...rest]) => [h, k, flip(iv), ...rest] }],
    ["altered text", { parts: ([h, k, iv, c, t]) => [h, k, iv, flip(c), t] }],
    ["an altered seal", { parts: ([h, k, iv, c, t]) => [h, k, iv, c, flip(t)] }],
    ["a seal cut short", { parts: ([h, k, iv, c]) => [h, k, iv, c, "AAAA"] }],
    ["four parts", { parts: (parts) => parts.slice(0, 4) }],
    ["six parts", { parts: (parts) => [...parts, "AAAA"] }],
    ["an empty part", { parts: ([h, , ...rest]) => [h, "", ...rest] }],
  ]) {
    it(`for ${what}`, async () => expect(await answer(await playToken(play, verdict(), o))).toBe("form"));
  }

  it("for text that is no token at all", async () => {
    for (const token of ["x", "....", "a.b.c", "a.b.c.d.e"]) expect(await answer(token), token).toBe("form");
  });

  it("for a verdict signed as Google signs it and not sealed", async () => {
    // What is inside the envelope, sent as it is: three parts and not five.
    const text = `${b64url(new TextEncoder().encode('{"alg":"ES256"}'))}.${b64url(new TextEncoder().encode(JSON.stringify(verdict())))}`;
    const signature = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, play.sign.privateKey, new TextEncoder().encode(text)));
    expect(await answer(`${text}.${b64url(signature)}`)).toBe("form");
  });
});

describe("refused for what the verdict says", () => {
  const cases = [
    ["nonce", "another request's hash", (v) => (v.requestDetails.nonce = b64url(new Uint8Array(32)))],
    ["nonce", "the challenge itself", (v) => (v.requestDetails.nonce = samples.challenge)],
    ["nonce", "a nonce cut short", (v) => (v.requestDetails.nonce = v.requestDetails.nonce.slice(0, 40))],
    ["nonce", "no nonce", (v) => delete v.requestDetails.nonce],
    ["nonce", "a standard request's hash in its place", (v) => ((v.requestDetails.requestHash = v.requestDetails.nonce), delete v.requestDetails.nonce)],
    ["nonce", "no request at all", (v) => delete v.requestDetails],
    ["nonce", "a request that is a list", (v) => (v.requestDetails = [])],
    ["package", "a request from another app", (v) => (v.requestDetails.requestPackageName = "com.example.other")],
    ["package", "another app's integrity", (v) => (v.appIntegrity.packageName = "com.example.other")],
    ["package", "an app Google couldn't evaluate, which has no name", (v) => (v.appIntegrity = { appRecognitionVerdict: "UNEVALUATED" })],
    ["package", "no app at all", (v) => delete v.appIntegrity],
    ["time", "no time", (v) => delete v.requestDetails.timestampMillis],
    ["time", "a time that is not one", (v) => (v.requestDetails.timestampMillis = "soon")],
    ["time", "an empty time", (v) => (v.requestDetails.timestampMillis = "")],
    ["time", "a time of nothing", (v) => (v.requestDetails.timestampMillis = null)],
    ["app", "a version Play doesn't know", (v) => (v.appIntegrity.appRecognitionVerdict = "UNRECOGNIZED_VERSION")],
    ["app", "a verdict Google didn't make", (v) => (v.appIntegrity.appRecognitionVerdict = "UNEVALUATED")],
    ["app", "another certificate", (v) => (v.appIntegrity.certificateSha256Digest = [b64url(new Uint8Array(32))])],
    ["app", "no certificate", (v) => (v.appIntegrity.certificateSha256Digest = [])],
    ["app", "a certificate outside a list", (v) => (v.appIntegrity.certificateSha256Digest = DIGESTS[0])],
    ["app", "a digest that isn't one", (v) => (v.appIntegrity.certificateSha256Digest = [null, "x", 7])],
    ["device", "a device that meets nothing, which has no labels", (v) => (v.deviceIntegrity = {})],
    ["device", "no device at all", (v) => delete v.deviceIntegrity],
    ["device", "a device that meets the basic label alone", (v) => (v.deviceIntegrity.deviceRecognitionVerdict = ["MEETS_BASIC_INTEGRITY"])],
    ["device", "an emulator", (v) => (v.deviceIntegrity.deviceRecognitionVerdict = ["MEETS_VIRTUAL_INTEGRITY"])],
    ["device", "a label outside a list", (v) => (v.deviceIntegrity.deviceRecognitionVerdict = "MEETS_DEVICE_INTEGRITY")],
  ];
  for (const [reason, what, change] of cases) {
    it(`"${reason}" for ${what}`, async () => {
      expect(await changed(change)).toBe(reason);
      // The preview is no gentler with any of them.
      expect(await changed(change, { development: true })).toBe(reason);
    });
  }

  it('"time" past five minutes and a minute\'s grace, or more than a minute ahead, and not at either edge', async () => {
    const at = Date.now();
    const token = await playToken(play, goodVerdict(HASH, at));
    for (const [later, word] of [[0, "passed"], [6 * MINUTE, "passed"], [6 * MINUTE + 1, "time"], [-MINUTE, "passed"], [-MINUTE - 1, "time"], [60 * MINUTE, "time"]]) {
      expect(await answer(token, { at: at + later }), `${later} ms later`).toBe(word);
    }
  });

  it('"test" for Play Console\'s test response in production; the preview takes one', async () => {
    const testing = (v) => (v.testingDetails = { isTestingResponse: true });
    expect(await changed(testing)).toBe("test");
    expect(await changed(testing, { development: true })).toBe("passed");
    expect(await changed((v) => (v.testingDetails = { isTestingResponse: false }))).toBe("passed");
  });

  it("the order of the checks is the spec's: form, test, nonce, package, time, app, device", async () => {
    const steps = [
      ["test", (v) => (v.testingDetails = { isTestingResponse: true })],
      ["nonce", (v) => (v.requestDetails.nonce = "x")],
      ["package", (v) => (v.requestDetails.requestPackageName = "x")],
      ["time", (v) => (v.requestDetails.timestampMillis = "0")],
      ["app", (v) => (v.appIntegrity.appRecognitionVerdict = "x")],
      ["device", (v) => (v.deviceIntegrity = {})],
    ];
    // Each verdict fails every step from one on, so the word it gets is the first of them.
    for (let i = 0; i < steps.length; i++) {
      expect(await changed((v) => steps.slice(i).forEach(([, change]) => change(v)))).toBe(steps[i][0]);
    }
    const all = goodVerdict(HASH);
    steps.forEach(([, change]) => change(all));
    expect(await answer(await playToken(play, all, { signWith: other.sign }))).toBe("form");
  });
});

describe("a broken setting", () => {
  it("is the deployment's fault and never a refusal, and its error names the setting and not its value", async () => {
    const token = await playToken(play, goodVerdict(HASH));
    const short = btoa("sixteen bytes!!!");
    for (const [setting, more] of [
      ["PLAY_INTEGRITY_DECRYPTION_KEY", { decryptionKey: "not base64!" }],
      ["PLAY_INTEGRITY_DECRYPTION_KEY", { decryptionKey: short }],
      ["PLAY_INTEGRITY_DECRYPTION_KEY", { decryptionKey: play.settings.PLAY_INTEGRITY_VERIFICATION_KEY }],
      ["PLAY_INTEGRITY_VERIFICATION_KEY", { verificationKey: "not base64!" }],
      ["PLAY_INTEGRITY_VERIFICATION_KEY", { verificationKey: play.settings.PLAY_INTEGRITY_DECRYPTION_KEY }],
      ["PASSKEY_ORIGINS", { origins: "https://litbible.net" }],
      ["PASSKEY_ORIGINS", { origins: "android:apk-key-hash:short" }],
    ]) {
      // A good token and a bad one alike: nothing can be judged with a broken setting.
      for (const sent of [token, "a.b.c.d.e"]) {
        const error = await checkPlayIntegrity(given(sent, more)).then(() => null, (e) => e);
        expect(error, setting).toBeInstanceOf(AttestationSettingBroken);
        expect(error.setting).toBe(setting);
        for (const value of Object.values(more)) expect(`${error.message} ${error.stack}`).not.toContain(value);
      }
    }
  });
});

// The verdict the Android app was asked for on 2026-12-22, over the fixed
// challenge (STUDY-DESK-FOR-THE-APPS.md, that date). IT HAS NOT COME YET
// (2026-12-30), so the shape every verdict above has is Google's page's and
// no real one's.
describe("the Android app's own sample", () => {
  if (!samples.androidVerdict) it.todo("a real verdict from an internal-testing build passes, once sealed again under a test's keys");
  else {
    it("a real verdict from an internal-testing build passes, once sealed again under a test's keys", async () => {
      const token = await playToken(play, samples.androidVerdict);
      expect(await answer(token, { at: Number(samples.androidVerdict.requestDetails.timestampMillis) })).toBe("passed");
    });
  }
});
