// What the spare key's tests need that only workerd has: the bindings, the
// database, the vectors' two service keys, and the hourly run. They are kept
// apart from test/notebook.js on purpose: the root suite imports that file
// in Node (through test/authenticator.js, the website's tests' passkey), and
// nothing here can load there.
import { env as bindings } from "cloudflare:workers";
// Read as text and parsed here (test/walkthrough.test.js says why).
import vectorsText from "../../../test/fixtures/notebook-crypto-vectors.json?raw";
import { runScheduled } from "../src/scheduled.js";
import { ref } from "./notebook.js";

const b64 = ref.toBase64url;

/**
 * The service's two test key pairs, the vectors' own (vitest.config.js sets
 * key 1 as the deployment's current key, with its secret; key 2's secret is
 * set by the test that needs it, with KEY2_ON). Each is { sk, d, public } as
 * bytes, with `secret` and `publicText` as the deployment's configuration
 * spells them.
 */
export const SERVICE_KEYS = JSON.parse(vectorsText).serviceHolder.serviceKeys.map((key) => {
  const d = ref.fromHex(key.d);
  const pub = ref.fromHex(key.public);
  return { sk: key.sk, d, public: pub, secret: ref.toBase64url(d), publicText: ref.toBase64url(pub) };
});
/** Bindings for a call or a run in which the service holds key 2 as well, and key 2 is the current one. */
export const KEY2_ON = { [`SERVICE_KEY_${SERVICE_KEYS[1].sk}`]: SERVICE_KEYS[1].secret, SERVICE_KEY_CURRENT: String(SERVICE_KEYS[1].sk) };
/** Bindings in which the service has lost key 1's secret: every holder sealed to it is dead. */
export const KEY1_LOST = { [`SERVICE_KEY_${SERVICE_KEYS[0].sk}`]: undefined };
/** Bindings in which the deployment holds no service key at all. */
export const NO_SERVICE_KEY = { ...KEY1_LOST, SERVICE_KEY_CURRENT: undefined };

/** The database, for a test that has to look, or to let time pass. */
export const db = bindings.DB;

/**
 * Lets time pass for a session, as the tests can and a reader can't: its
 * sign-in, and the moment it first opened the notebook, are moved `days`
 * back. Seven days on, a session is no longer new to the notebook.
 */
export async function age(device, days) {
  const hash = b64(await ref.sha256(ref.utf8(device.token)));
  const back = (time) => (time ? new Date(Date.parse(time) - days * 24 * 60 * 60 * 1000).toISOString() : null);
  const row = await db.prepare("SELECT created, opened FROM sessions WHERE token_hash = ?").bind(hash).first();
  await db.prepare("UPDATE sessions SET created = ?, opened = ? WHERE token_hash = ?").bind(back(row.created), back(row.opened), hash).run();
}

/**
 * The hourly run, again and again with these bindings, until no service's
 * holder's record waits to be moved to the current service key (a run moves
 * a fixed number, and a test file leaves many notebooks behind it). Returns
 * the last run's counts.
 */
export async function moveAll(overrides = {}) {
  for (let i = 0; i < 200; i++) {
    const did = await runScheduled({ ...bindings, ...overrides });
    if (!did.spare || did.spare.waiting === 0 || did.spare.moved === 0) return did;
  }
  throw new Error("records were still waiting after 200 runs");
}
