// What the notice's tests share. A notice is written here THE WAY BVJ WRITES
// ONE: by the script's own steps and statements (scripts/notice-lib.mjs),
// one statement at a time against the tests' database, where the script's
// command line hands each to Wrangler. So every test that reads a notice
// through a request also tests the only writer there is.
//
// Only workerd has the bindings, so this is kept apart from test/notebook.js
// (which the root suite loads in Node), as test/spare-kit.js is.
import { env as bindings } from "cloudflare:workers";
import * as script from "../scripts/notice-lib.mjs";
import { tokenHash } from "./notebook.js";

export { script };

export const db = bindings.DB;
export const DAY = 24 * 60 * 60 * 1000;

/** The script's database: each statement run by itself, as text, with no bound value. */
export const scriptDb = {
  dry: false,
  /** Every statement the script ran, in order, for a test that has to look. */
  ran: [],
  async read(statement) {
    scriptDb.ran.push(statement);
    return (await db.prepare(statement).all()).results;
  },
  async write(statement) {
    scriptDb.ran.push(statement);
    await db.prepare(statement).run();
  },
};

/** The id the service keeps for the account a device (or a bare token) is signed in to. */
export async function accountOf(device) {
  const hash = await tokenHash(typeof device === "string" ? { token: device } : device);
  return (await db.prepare("SELECT account FROM sessions WHERE token_hash = ?").bind(hash).first()).account;
}

/** The parts of each kind's sentence, enough for a notice. A test changes what it is about. */
export const PARTS = {
  policy: { which: "privacy", effective: "2027-03-12", what: "We now say how long a notice is kept." },
  demand: {
    form: "before",
    received: "2026-12-14",
    instrument: "subpoena",
    issuer: "the Superior Court of California, County of Alameda",
    number: "RG-2026-1234",
    what: "account",
    answerBy: "2026-12-30",
  },
  breach: { learned: "2026-12-14", exposed: "No notebook was opened.", done: "We have closed the way in." },
  suspended: { reason: "it was sending thousands of requests a minute" },
};

/** A notice to every account, written by the script. Returns it as the database has it. */
export const toEvery = async (kind = "policy", parts = {}) => (await script.writeNotice(scriptDb, kind, { ...PARTS[kind], ...parts }, "every"))[0];

/** A notice to one device's account, written by the script. */
export const toAccount = async (device, kind = "demand", parts = {}) =>
  (await script.writeNotice(scriptDb, kind, { ...PARTS[kind], ...parts }, [{ account: await accountOf(device) }]))[0];

/** Suspends a device's account, by the script. Returns { account, notice }. */
export const suspendAccount = async (device, parts = {}) => script.suspend(scriptDb, { account: await accountOf(device) }, { ...PARTS.suspended, ...parts });

/** Lifts it. */
export const liftAccount = async (device) => script.lift(scriptDb, { account: await accountOf(device) });

const back = (time, ms) => new Date(Date.parse(time) - ms).toISOString();

/**
 * Lets time pass for a notice, as the tests can and a reader can't: its
 * `posted`, and the moment a device's account was shown it, are moved `ms`
 * back.
 */
export async function ageNotice(notice, ms) {
  await db.batch([
    db.prepare("UPDATE notices SET posted = ?, shown = CASE WHEN shown IS NULL THEN NULL ELSE ? END WHERE id = ?").bind(back(notice.posted, ms), notice.shown ? back(notice.shown, ms) : null, notice.id),
  ]);
}

/** Sets when a notice was marked shown, for the account it is to, or for one account's mark of a notice to every account. */
export async function setShown(notice, when, device = null) {
  if (notice.account !== null) await db.prepare("UPDATE notices SET shown = ? WHERE id = ?").bind(when, notice.id).run();
  else await db.prepare("UPDATE notice_marks SET shown = ? WHERE notice = ? AND account = ?").bind(when, notice.id, await accountOf(device)).run();
}

/** Sets when a device's account was made. */
export const madeAt = async (device, when) => db.prepare("UPDATE accounts SET created = ? WHERE id = ?").bind(when, await accountOf(device)).run();

/** A notice's row, or null. */
export const stored = (id) => db.prepare("SELECT * FROM notices WHERE id = ?").bind(id).first();

/** The marks of a notice to every account, as { account: shown }. */
export async function marksOf(notice) {
  const { results } = await db.prepare("SELECT account, shown FROM notice_marks WHERE notice = ?").bind(notice.id).all();
  return Object.fromEntries(results.map((row) => [row.account, row.shown]));
}
