// The apps prove they are the apps (src/attestation.js), through the
// requests themselves: what GET /sign-in says, which requests need a proof,
// in what order it is checked, and what a refusal leaves behind. The two
// verifiers' own refusals are in test/app-attest.test.js and
// test/play-integrity.test.js.
//
// FIRST OF ALL: a client that sends nothing new is answered as it was before
// any of this, until a deployment requires the proof.
import { describe, expect, it, vi } from "vitest";
// The test pool has loaded the service, with Apple's root, before this file runs: forget it, so that the stand-in is what is read.
vi.hoisted(() => vi.resetModules());
vi.mock("../src/apple-root.js", async () => (await import("./attest-kit.js")).testRoot);
import { env } from "cloudflare:workers";
import { APP_ID, PACKAGE, appAttest, b64url, goodVerdict, playConsole, playToken, requestHash } from "./attest-kit.js";
import { ORIGIN, attest, newPasskey } from "./authenticator.js";
import { call } from "./call.js";
import { must } from "./notebook.js";
import { requestHash as serviceHash } from "../src/attestation.js";

const play = await playConsole();
/** Nothing checked, whatever the preview's configuration sets. */
const NONE = { APP_ATTEST_APP_ID: undefined, PLAY_INTEGRITY_PACKAGE: undefined };
const APPLE = { ...NONE, APP_ATTEST_APP_ID: APP_ID };
const GOOGLE = { ...NONE, ...play.settings };
const BOTH = { APP_ATTEST_APP_ID: APP_ID, ...play.settings };
const REQUIRED = { ...BOTH, ATTESTATION_REQUIRED: "on" };

const OPTIONS = "/sign-in/new-passkey/options";
const NEW = "/sign-in/new-passkey";
const BROWSER = { origin: ORIGIN };

const count = async (table) => (await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first()).n;
const written = async () => [await count("accounts"), await count("ways"), await count("sessions")];
const challengeLeft = async (challenge) => (await env.DB.prepare("SELECT 1 FROM challenges WHERE id = ?").bind(challenge).first()) !== null;

/** Options for a new passkey, asked for as an app does (no Origin) or as a browser does. */
const options = async (headers = {}, more = {}) => (await must("POST", OPTIONS, { headers, env: more })).publicKey;
const proofs = {
  appAttest: async (challenge, o) => b64url(await appAttest(await requestHash(challenge), o)),
  playIntegrity: async (challenge, change = () => {}) => {
    const verdict = goodVerdict(await requestHash(challenge));
    change(verdict);
    return playToken(play, verdict);
  },
};
/** A new passkey's answer to `publicKey`, with whatever else the body carries. */
const answer = async (publicKey, body = {}, { more = REQUIRED, headers = {}, passkey = {} } = {}) =>
  call("POST", NEW, { body: { credential: await attest(await newPasskey(), publicKey, passkey), ...body }, headers, env: more });

describe("what both proofs are made over", () => {
  it("is SHA-256 of the label, a line feed, and the challenge's text: the value the apps were given on 2026-12-22", async () => {
    const hash = await serviceHash("GYwM6IcgTWumL7sejSM1cMP2y8306KRipb5_6rqyNSI");
    expect(b64url(hash)).toBe("CwQpW4jkD0OvaFC2ofXEAXJIP0LZ5RNMdc4fok21dE0");
    expect(await requestHash("GYwM6IcgTWumL7sejSM1cMP2y8306KRipb5_6rqyNSI")).toEqual(hash);
  });
});

describe("GET /sign-in", () => {
  const said = async (more) => (await must("GET", "/sign-in", { env: more })).attest;

  it("says nothing of it where neither is checked, as before, even where it is required", async () => {
    expect(Object.keys(await must("GET", "/sign-in", { env: { ...NONE, TURNSTILE_SITE_KEY: undefined } }))).toEqual(["time", "ways"]);
    expect(await said({ ...NONE, ATTESTATION_REQUIRED: "on" })).toBeUndefined();
  });

  it("names the members it checks, App Attest first, and whether one is required", async () => {
    expect(await said(APPLE)).toEqual({ with: ["appAttest"], required: false });
    expect(await said(GOOGLE)).toEqual({ with: ["playIntegrity"], required: false });
    expect(await said(BOTH)).toEqual({ with: ["appAttest", "playIntegrity"], required: false });
    expect(await said(REQUIRED)).toEqual({ with: ["appAttest", "playIntegrity"], required: true });
  });

  it("names Play Integrity only where the package and both keys are set", async () => {
    for (const name of Object.keys(play.settings)) {
      for (const empty of [undefined, "", " "]) expect(await said({ ...GOOGLE, [name]: empty }), name).toBeUndefined();
    }
  });

  it("requires it for the word \"on\" and no other", async () => {
    for (const word of [undefined, "", "off", "true", "1", "no"]) expect((await said({ ...BOTH, ATTESTATION_REQUIRED: word })).required, String(word)).toBe(false);
  });

  it("carries neither of Play Console's keys", async () => {
    const text = JSON.stringify(await must("GET", "/sign-in", { env: REQUIRED }));
    expect(text).not.toContain(play.settings.PLAY_INTEGRITY_DECRYPTION_KEY);
    expect(text).not.toContain(play.settings.PLAY_INTEGRITY_VERIFICATION_KEY);
  });
});

describe("a client that sends nothing new", () => {
  for (const [what, more] of [["neither is checked", NONE], ["App Attest is checked", APPLE], ["both are checked", BOTH], ["the preview is as it is configured", {}]]) {
    it(`makes an account as before where ${what}, as an app and as a browser`, async () => {
      for (const headers of [{}, BROWSER]) {
        const res = await answer(await options(headers, more), {}, { more, headers });
        expect(res.status).toBe(200);
        expect(Object.keys(res.body)).toEqual(["time", "token", "expires", "created", "way"]);
        expect(res.body.created).toBe(true);
      }
    });
  }
});

describe("a member the deployment doesn't check", () => {
  it("is ignored whatever it holds, as an unknown member is", async () => {
    for (const [body, more] of [
      [{ appAttest: "not base64url!", playIntegrity: 7 }, NONE],
      [{ playIntegrity: { any: "thing" } }, APPLE],
      [{ appAttest: "" }, GOOGLE],
    ]) {
      expect((await answer(await options({}, more), body, { more })).status, JSON.stringify(body)).toBe(200);
    }
  });

  it("is no proof where one is required", async () => {
    const more = { ...APPLE, ATTESTATION_REQUIRED: "on" };
    const publicKey = await options({}, more);
    const res = await answer(publicKey, { playIntegrity: await proofs.playIntegrity(publicKey.challenge) }, { more });
    expect([res.status, res.body.error, res.body.rule]).toEqual([422, "not_allowed", "attestation"]);
  });

  it("doesn't count beside one it does check", async () => {
    const publicKey = await options({}, APPLE);
    const res = await answer(publicKey, { appAttest: await proofs.appAttest(publicKey.challenge), playIntegrity: "x" }, { more: APPLE });
    expect(res.status).toBe(200);
  });
});

describe("the form of a member the deployment checks", () => {
  const cases = [
    ["appAttest", ""],
    ["appAttest", "A"],
    ["appAttest", "AA=="],
    ["appAttest", "a+/b"],
    ["appAttest", 7],
    ["appAttest", {}],
    ["appAttest", false],
    ["appAttest", b64url(new Uint8Array(16385))],
    ["playIntegrity", ""],
    ["playIntegrity", "a b"],
    ["playIntegrity", "a=.b"],
    ["playIntegrity", "a.b\n"],
    ["playIntegrity", 7],
    ["playIntegrity", ["a.b.c.d.e"]],
    ["playIntegrity", "a".repeat(16385)],
  ];
  it("is bad_request naming the member, before the challenge is used or anything is written", async () => {
    const before = await written();
    for (const [member, value] of cases) {
      const publicKey = await options();
      const { status, body } = await answer(publicKey, { [member]: value });
      expect([status, body.error, body.field], `${member}: ${JSON.stringify(value).slice(0, 20)}`).toEqual([400, "bad_request", member]);
      expect(await challengeLeft(publicKey.challenge)).toBe(true);
    }
    expect(await written()).toEqual(before);
  });

  it("allows 16,384 bytes and 16,384 characters, which then fail their check and not their form", async () => {
    for (const body of [{ appAttest: b64url(new Uint8Array(16384)) }, { playIntegrity: "a".repeat(16384) }]) {
      const res = await answer(await options(), body);
      expect([res.status, res.body.error, res.body.reason]).toEqual([403, "attestation_refused", "form"]);
    }
  });

  it("is bad_request with the field body for a request that carries both, good ones included", async () => {
    const publicKey = await options();
    const both = { appAttest: await proofs.appAttest(publicKey.challenge), playIntegrity: await proofs.playIntegrity(publicKey.challenge) };
    const { status, body } = await answer(publicKey, both);
    expect([status, body.error, body.field]).toEqual([400, "bad_request", "body"]);
    expect(await challengeLeft(publicKey.challenge)).toBe(true);
  });

  it("takes null as a member left out", async () => {
    const publicKey = await options();
    expect((await answer(publicKey, { appAttest: await proofs.appAttest(publicKey.challenge), playIntegrity: null })).status).toBe(200);
    const none = await answer(await options(), { appAttest: null, playIntegrity: null });
    expect([none.status, none.body.rule]).toEqual([422, "attestation"]);
  });
});

describe("where a proof is required", () => {
  it("an app makes an account with a good one of either kind", async () => {
    for (const member of ["appAttest", "playIntegrity"]) {
      const publicKey = await options({}, REQUIRED);
      const res = await answer(publicKey, { [member]: await proofs[member](publicKey.challenge) });
      expect(res.status, member).toBe(200);
      expect(Object.keys(res.body)).toEqual(["time", "token", "expires", "created", "way"]);
      expect((await must("GET", "/account", { token: res.body.token })).ways.map((way) => way.id)).toEqual([res.body.way.id]);
    }
  });

  it("an app with none is refused by the rule attestation: nothing is written, and the challenge is spent", async () => {
    const before = await written();
    const publicKey = await options({}, REQUIRED);
    const res = await answer(publicKey);
    expect([res.status, res.body.error, res.body.rule]).toEqual([422, "not_allowed", "attestation"]);
    expect(await written()).toEqual(before);
    expect(await challengeLeft(publicKey.challenge)).toBe(false);
  });

  it("an app's challenge can't be answered as a browser's: its answer's own Origin changes nothing", async () => {
    const before = await written();
    for (const headers of [BROWSER, { origin: "http://localhost:4321" }, { origin: "null" }]) {
      const res = await answer(await options({}, REQUIRED), {}, { headers });
      expect([res.status, res.body.rule], headers.origin).toEqual([422, "attestation"]);
    }
    expect(await written()).toEqual(before);
  });

  it("a browser's challenge needs none, whatever its answer's own headers say", async () => {
    for (const headers of [BROWSER, {}]) expect((await answer(await options(BROWSER, REQUIRED), {}, { headers })).status).toBe(200);
  });

  it("asks one proof or the other of every request that begins an account: an empty or a null Origin is a browser's, and Turnstile's to check", async () => {
    const turnstile = { TURNSTILE_SITE_KEY: "1x00000000000000000000AA", TURNSTILE_SECRET: "1x0000000000000000000000000000000AA" };
    for (const origin of ["null", "", "https://evil.example"]) {
      const res = await call("POST", OPTIONS, { headers: { origin }, env: { ...REQUIRED, ...turnstile } });
      expect([res.status, res.body.rule], origin).toEqual([422, "turnstile"]);
    }
    const app = await call("POST", OPTIONS, { env: { ...REQUIRED, ...turnstile } });
    expect(app.status).toBe(200);
    const row = await env.DB.prepare("SELECT purpose FROM challenges WHERE id = ?").bind(app.body.publicKey.challenge).first();
    expect(row.purpose).toBe("passkey_new_app");
  });

  it("refuses every app, and no browser, where the deployment checks neither kind", async () => {
    const more = { ...NONE, ATTESTATION_REQUIRED: "on" };
    const publicKey = await options({}, more);
    const res = await answer(publicKey, { appAttest: await proofs.appAttest(publicKey.challenge) }, { more });
    expect([res.status, res.body.rule]).toEqual([422, "attestation"]);
    expect((await answer(await options(BROWSER, more), {}, { more })).status).toBe(200);
  });

  it("asks it of nothing else: not a passkey's sign-in, and not a passkey added to an account that exists", async () => {
    const publicKey = await options({}, REQUIRED);
    const passkey = await newPasskey();
    const made = await must("POST", NEW, { body: { credential: await attest(passkey, publicKey), appAttest: await proofs.appAttest(publicKey.challenge) }, env: REQUIRED });
    const { assert } = await import("./authenticator.js");
    const asked = await must("POST", "/sign-in/passkey/options", { env: REQUIRED });
    const again = await call("POST", "/sign-in/passkey", { body: { credential: await assert(passkey, asked.publicKey) }, env: REQUIRED });
    expect(again.status).toBe(200);
    const added = await must("POST", "/ways/passkey/options", { token: made.token, env: REQUIRED });
    const way = await call("POST", "/ways/passkey", { token: made.token, body: { credential: await attest(await newPasskey(), added.publicKey) }, env: REQUIRED });
    expect(way.status).toBe(200);
  });
});

describe("a proof that fails", () => {
  /** One change to each kind of proof, and the word for it. */
  const bad = [
    ["appAttest", (challenge) => proofs.appAttest(challenge, { appId: "ABCDE12345.com.example.app" }), "app"],
    ["appAttest", async () => proofs.appAttest("another challenge"), "nonce"],
    ["playIntegrity", (challenge) => proofs.playIntegrity(challenge, (v) => (v.deviceIntegrity = {})), "device"],
    ["playIntegrity", async () => proofs.playIntegrity("another challenge"), "nonce"],
  ];
  it("is attestation_refused with its reason, required or not, for an app's challenge and a browser's: nothing is written, and the challenge is spent", async () => {
    const before = await written();
    for (const more of [REQUIRED, BOTH]) {
      for (const headers of [{}, BROWSER]) {
        for (const [member, make, reason] of bad) {
          const publicKey = await options(headers, more);
          const { status, body } = await answer(publicKey, { [member]: await make(publicKey.challenge) }, { more, headers });
          expect([status, body.error, body.reason], `${member} ${reason}`).toEqual([403, "attestation_refused", reason]);
          expect(Object.keys(body)).toEqual(["time", "error", "message", "reason"]);
          expect(await challengeLeft(publicKey.challenge)).toBe(false);
        }
      }
    }
    expect(await written()).toEqual(before);
  });

  it("can't be sent again with a good one: the challenge is gone", async () => {
    const publicKey = await options();
    const passkey = await newPasskey();
    const credential = await attest(passkey, publicKey);
    expect((await call("POST", NEW, { body: { credential, appAttest: await proofs.appAttest("x") }, env: REQUIRED })).status).toBe(403);
    const again = await call("POST", NEW, { body: { credential, appAttest: await proofs.appAttest(publicKey.challenge) }, env: REQUIRED });
    expect([again.status, again.body.error]).toEqual([410, "gone"]);
  });

  it("and a proof that passed is good for one account: the same one with another challenge is refused", async () => {
    for (const member of ["appAttest", "playIntegrity"]) {
      const first = await options();
      const proof = await proofs[member](first.challenge);
      expect((await answer(first, { [member]: proof })).status).toBe(200);
      const res = await answer(await options(), { [member]: proof });
      expect([res.status, res.body.reason], member).toEqual([403, "nonce"]);
    }
  });
});

describe("the order of the checks", () => {
  const failing = "AAAA"; // a form that is allowed, and a proof that isn't one
  const sent = async (publicKey, body, passkey) => answer(publicKey, body, { passkey });

  it("puts the member's form before the PRF rule, and the PRF rule, the client data, the challenge, and the passkey before the proof", async () => {
    const prf = { clientExtensionResults: { prf: { results: { first: "AAAA" } } } };
    const form = await sent(await options(), { appAttest: "!" }, prf);
    expect([form.body.error, form.body.field]).toEqual(["bad_request", "appAttest"]);

    const rule = await sent(await options(), { appAttest: failing }, prf);
    expect([rule.body.error, rule.body.rule]).toEqual(["not_allowed", "prf_results"]);

    const type = await sent(await options(), { appAttest: failing }, { clientData: { type: "webauthn.get" } });
    expect([type.body.error, type.body.reason]).toEqual(["passkey_refused", "type"]);

    const gone = await sent({ ...(await options()), challenge: b64url(new Uint8Array(32)) }, { appAttest: failing });
    expect(gone.body.error).toBe("gone");

    const origin = await sent(await options(), { appAttest: failing }, { origin: "https://evil.example" });
    expect([origin.body.error, origin.body.reason]).toEqual(["passkey_refused", "origin"]);

    const rp = await sent(await options(), {}, { rpId: "evil.example" });
    expect([rp.body.error, rp.body.reason]).toEqual(["passkey_refused", "rp"]);
  });

  it("puts the proof before exists: a passkey someone has isn't told apart by a request that proves nothing", async () => {
    const passkey = await newPasskey();
    const make = async (body) => {
      const publicKey = await options();
      return call("POST", NEW, { body: { credential: await attest(passkey, publicKey), ...(await body(publicKey.challenge)) }, env: REQUIRED });
    };
    const good = async (challenge) => ({ appAttest: await proofs.appAttest(challenge) });
    expect((await make(good)).status).toBe(200);
    expect((await make(async () => ({}))).body.rule).toBe("attestation");
    expect((await make(async () => ({ appAttest: failing }))).body.error).toBe("attestation_refused");
    expect((await make(good)).body.error).toBe("exists");
  });
});

describe("the preview and production", () => {
  it("take a development build's proof, and Play Console's test response, on the preview alone", async () => {
    for (const [member, change, reason] of [
      ["appAttest", { aaguid: "appattestdevelop" }, "environment"],
      ["playIntegrity", (v) => (v.testingDetails = { isTestingResponse: true }), "test"],
    ]) {
      for (const environment of ["preview", "production", "Preview", "", undefined]) {
        const more = { ...REQUIRED, ENVIRONMENT: environment };
        const publicKey = await options({}, more);
        const res = await answer(publicKey, { [member]: await proofs[member](publicKey.challenge, change) }, { more });
        if (environment === "preview") expect(res.status).toBe(200);
        else expect([res.status, res.body.reason], `${member}, ${environment}`).toEqual([403, reason]);
      }
    }
  });
});

describe("a broken setting, and the log", () => {
  it("answers error, writes nothing, and logs the kind of failure and nothing of the setting or the proof", async () => {
    const before = await written();
    for (const [member, broken] of [
      ["appAttest", { APP_ATTEST_APP_ID: "com.litbible.app" }],
      ["playIntegrity", { PLAY_INTEGRITY_DECRYPTION_KEY: "a-key-that-will-not-import" }],
      ["playIntegrity", { PLAY_INTEGRITY_VERIFICATION_KEY: "a-key-that-will-not-import" }],
    ]) {
      const more = { ...REQUIRED, ...broken };
      const publicKey = await options({}, more);
      const proof = await proofs[member](publicKey.challenge);
      const lines = [];
      const logs = ["log", "error"].map((name) => vi.spyOn(console, name).mockImplementation((line) => lines.push(String(line))));
      const res = await answer(publicKey, { [member]: proof }, { more });
      logs.forEach((log) => log.mockRestore());
      expect([res.status, res.body.error]).toEqual([500, "error"]);
      expect(JSON.stringify(res.body)).not.toContain("PLAY_INTEGRITY");
      expect(lines.map((line) => JSON.parse(line).failure ?? JSON.parse(line).refused)).toEqual(["AttestationSettingBroken", "error"]);
      expect(lines.join()).not.toContain(proof.slice(0, 24));
      expect(lines.join()).not.toContain(Object.values(broken)[0]);
    }
    expect(await written()).toEqual(before);
  });

  it("holds nothing of a proof in any line, passed or refused", async () => {
    for (const member of ["appAttest", "playIntegrity"]) {
      for (const good of [true, false]) {
        const publicKey = await options();
        const proof = await proofs[member](good ? publicKey.challenge : "another challenge");
        const lines = [];
        const logs = ["log", "error", "warn", "info", "debug"].map((name) => vi.spyOn(console, name).mockImplementation((...line) => lines.push(line.map(String).join())));
        const res = await answer(publicKey, { [member]: proof });
        logs.forEach((log) => log.mockRestore());
        expect(res.status).toBe(good ? 200 : 403);
        expect(lines).toHaveLength(1);
        for (const part of proof.split(".")) expect(lines[0]).not.toContain(part.slice(0, 24));
        expect(lines[0]).not.toContain(PACKAGE);
        expect(lines[0]).not.toContain(publicKey.challenge);
      }
    }
  });
});
