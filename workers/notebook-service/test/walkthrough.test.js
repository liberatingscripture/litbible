// The vectors' two walkthroughs, end to end against the Worker in workerd.
//
// The first: a first device, a second joined by passkey, a third approved,
// one removed with a change of key, a switch to "this device only," and a
// recovery by code (test/walkthrough.js). The second, a notebook at the
// default (test/walkthrough-spare.js): a first device that sets up with the
// spare key, a second that signs in and is handed the key, a device removed,
// and “End-to-end encryption” turned on and off again.
// scripts/walkthrough.mjs runs the same steps against a deployed service.
import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import * as ref from "../../../src/lib/desk-crypto.mjs";
// Read as text and parsed here: the file holds characters (the white space a pasted code
// can carry) that Vite's own JSON import turns into a module workerd can't parse.
import vectorsText from "../../../test/fixtures/notebook-crypto-vectors.json?raw";
import { hashText } from "../src/session.js";
import { NEW_DAYS } from "../src/spare.js";
import { SECRET, call, freshAccount } from "./call.js";
import { walkthroughSteps } from "./walkthrough.js";
import { spareKeySteps } from "./walkthrough-spare.js";

const vectors = JSON.parse(vectorsText);

/** The steps share one notebook and run in order; the first to fail stops the rest. */
function inOrder(steps) {
  let stopped = false;
  for (const { name, run } of steps) {
    it(name, async ({ skip }) => {
      if (stopped) skip();
      try {
        await run();
      } catch (error) {
        stopped = true;
        throw error;
      }
    });
  }
}

describe("the test vectors' walkthrough, with the service in the middle", () => {
  inOrder(walkthroughSteps({ call, ref, vectors, secret: SECRET, account: freshAccount("walkthrough") }));
});

describe("the test vectors' walkthrough of the spare key, with the service in the middle", () => {
  /** Seven days pass for a session, as only a test can make them: the time it first opened the notebook is moved back. */
  const pass = async (token) => {
    const hash = await hashText(token);
    const { opened } = await env.DB.prepare("SELECT opened FROM sessions WHERE token_hash = ?").bind(hash).first();
    const earlier = new Date(Date.parse(opened) - NEW_DAYS * 24 * 60 * 60 * 1000).toISOString();
    await env.DB.prepare("UPDATE sessions SET opened = ? WHERE token_hash = ?").bind(earlier, hash).run();
  };
  const steps = spareKeySteps({ call, ref, vectors, secret: SECRET, account: freshAccount("walkthrough-spare"), pass });
  it("plays every step of the vectors' second notebook but the last, which is the service's own (test/spare-moves.test.js)", () => {
    expect(steps).toHaveLength(8);
    expect(vectors.walkthrough.spareKey.steps).toHaveLength(7);
  });
  inOrder(steps);
});

describe("the same walkthrough as a deployed service runs it, with no way to let time pass", () => {
  const steps = spareKeySteps({ call, ref, vectors, secret: SECRET, account: freshAccount("walkthrough-spare-http") });
  it("stops at the service's refusal, and still ends by deleting the account", () => expect(steps).toHaveLength(6));
  inOrder(steps);
});

describe("the same walkthrough against a service key that isn't the vectors'", () => {
  // A deployment's key is its own. The device then seals the holder's record to the key the
  // service names, with the reference, and every other value is still the vectors'.
  const KEY2 = vectors.serviceHolder.serviceKeys[1];
  const b64 = (hex) => ref.toBase64url(ref.fromHex(hex));
  const other = { SERVICE_KEY_CURRENT: String(KEY2.sk), [`SERVICE_KEY_${KEY2.sk}`]: b64(KEY2.d), [`SERVICE_KEY_PUBLIC_${KEY2.sk}`]: b64(KEY2.public) };
  const withKey2 = (method, path, options = {}) => call(method, path, { ...options, env: other });
  inOrder(spareKeySteps({ call: withKey2, ref, vectors, secret: SECRET, account: freshAccount("walkthrough-spare-key2") }));
});
