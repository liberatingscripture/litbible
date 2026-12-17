// Sessions: who is asking, and whether they have proved the notebook's key.
//
// The interface knows three kinds of session ("Three kinds of session"):
//
//   signed in  the service knows which account the session belongs to;
//   open       signed in, attached to an entry in the device list, and proved
//              for the account's current kid;
//   neither    gets nothing.
//
// "Open" is never stored. It is worked out on every request from three facts:
// the session's device still has an entry, the kid the session proved, and
// the account's kid now. So a change of key closes every other session by
// moving one number, and removing a device closes its sessions by deleting
// its entry.
//
// HOW A SESSION BEGINS is not this file's business. Sign-in is src/signin.js
// (a passkey, Apple, Google), and the preview has a way in of its own
// (src/preview.js). Each ends by calling createSession() and changes nothing
// here or in any request that reads a session.
//
// HOW LONG A SESSION LASTS. Thirty days from sign-in. A session that is OPEN
// is kept alive by use: each day it is used, it is given thirty days more,
// up to a year from the sign-in that made it, and then the reader signs in
// again. A session that is signed in and no more is never extended, so a
// sign-in that can't open the notebook (a stolen one, say) runs out on its
// own. Nothing a client sends renews a session; the token never changes.
//
// A session token is 32 random bytes, sent as `Authorization: Bearer <token>`.
// It is made from no key and stands in for none, and only its SHA-256 is
// stored, so a copy of the database holds no usable session.

import { after, answer, notAllowed, now, readJson, refuse } from "./http.js";
import { fromBase64url, toBase64url } from "./check.js";
import { transact } from "./db.js";
import { suspendedNotice } from "./notices.js";
import { NEW_DAYS, holdsServiceKey } from "./spare.js";

const DAY_MS = 24 * 60 * 60 * 1000;
export const SESSION_DAYS = 30;
/** However often it is used, a session ends this long after the sign-in that made it. */
export const SESSION_MAX_DAYS = 365;
/** A session that sends this many wrong key proofs is ended. */
export const MAX_WRONG_PROOFS = 5;
/** A device's "last seen" is written at most this often. */
const SEEN_EVERY_MS = 60 * 60 * 1000;
/** An open session's end is moved at most this often. */
const EXTEND_EVERY_MS = DAY_MS;
/** How long a session is new to the notebook after it first opens it ("A session new to the notebook"). */
const NEW_MS = NEW_DAYS * DAY_MS;
/** How long the service remembers a session after it ends, where it remembers one at all. */
export const REMEMBER_DAYS = 90;
const REMEMBER_MS = REMEMBER_DAYS * DAY_MS;
/** A session is handed the spare key only this long after the sign-in that made it. BVJ, 2026-11-30. */
export const FRESH_MINUTES = 10;

// The scheme's name is matched in any case, as HTTP says it is (RFC 9110, 11.1).
const BEARER = /^Bearer ([A-Za-z0-9_-]{43})$/i;

const sha256 = async (bytes) => new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));

/** SHA-256 of a text's UTF-8 bytes. */
export const digestText = (text) => sha256(new TextEncoder().encode(text));

/** base64url(SHA-256(text)): how a session token is kept. */
export const hashText = async (text) => toBase64url(await digestText(text));

/** Compares two SHA-256 digests without leaking where they differ. */
export const sameDigest = (a, b) => a.byteLength === b.byteLength && crypto.subtle.timingSafeEqual(a, b);

/**
 * Starts a session for an account, through one of its ways in. Returns the
 * token, which is shown this once.
 *
 * The session is written only if that way in still stands, in the same
 * statement: a way removed while its sign-in was being checked gets no
 * session that would outlive its removal. Then the client is told to try
 * again ("busy"), and the second try finds the way gone.
 */
export async function createSession(env, { account, way }) {
  const token = toBase64url(crypto.getRandomValues(new Uint8Array(32)));
  const created = now();
  const expires = after(created, SESSION_DAYS * DAY_MS);
  const made = (
    await env.DB.batch([
      // The account's sessions that ran out are swept here, where the next one is made, and the
      // ones that had opened the notebook are remembered first (rememberExpired, below).
      ...rememberExpired(env.DB, created, account),
      env.DB.prepare(
        `INSERT INTO sessions (token_hash, account, way, created, expires)
         SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM ways WHERE id = ? AND account = ?)`,
      ).bind(await hashText(token), account, way, created, expires, way, account),
    ])
  ).at(-1);
  if (made.meta.changes !== 1) refuse(503, "busy");
  return { token, expires };
}

/**
 * For the five requests a suspended account is still answered: GET /account,
 * POST /notices/shown, DELETE /session, DELETE /account, and DELETE /waiting
 * ("A suspended account"). Every other request leaves it out, and is refused.
 */
export const EVEN_SUSPENDED = Object.freeze({ evenSuspended: true });

/**
 * The session a request carries, with its account as it stands now. Refuses
 * with "sign_in" when there is none. Nothing in a request's body or address
 * is ever taken as proof of who is asking.
 *
 * A SUSPENDED ACCOUNT is refused here, "suspended" with its notice in the
 * body: after the session is known and before everything else, whatever the
 * request sent and whatever the session's standing. So a request that isn't
 * one of the five is refused by default, and a new request has to ask to be
 * answered (EVEN_SUSPENDED) to be a sixth. A refused request changes nothing:
 * it neither moves the device's "last seen" nor extends the session. Signing
 * in takes no session, so it never comes here and is never refused.
 */
export async function authenticate(request, env, { evenSuspended = false } = {}) {
  const match = BEARER.exec(request.headers.get("authorization") ?? "");
  if (!match) refuse(401, "sign_in");
  const tokenHash = await hashText(match[1]);
  const row = await env.DB.prepare(
    `SELECT s.account, s.way, s.device, s.open_kid, s.created, s.expires, s.opened, s.never_new, s.asked, s.was,
            a.notebook, a.kid, a.proof_hash, a.lists, a.rev, a.row_count, a.row_bytes, a.suspended,
            d.id AS entry, d.seen,
            h.id AS spare, h.sk AS spare_sk
       FROM sessions s
       JOIN accounts a ON a.id = s.account
       LEFT JOIN devices d ON d.account = s.account AND d.id = s.device
       LEFT JOIN holders h ON h.account = s.account AND h.kind = 'service'
      WHERE s.token_hash = ?`,
  )
    .bind(tokenHash)
    .first();
  const time = now();
  if (!row || row.expires <= time) refuse(401, "sign_in");
  if (row.suspended !== null && !evenSuspended) {
    refuse(403, "suspended", { notice: await suspendedNotice(env.DB, row.account) });
  }

  const attached = row.entry !== null;
  const open = row.kid > 0 && attached && row.open_kid === row.kid;
  if (open && Date.parse(time) - Date.parse(row.seen) > SEEN_EVERY_MS) {
    await env.DB.prepare("UPDATE devices SET seen = ? WHERE account = ? AND id = ?")
      .bind(time, row.account, row.device)
      .run();
  }
  // An open session is kept alive by use: thirty days from now, and never past a year from its sign-in.
  let expires = row.expires;
  if (open) {
    const last = after(row.created, SESSION_MAX_DAYS * DAY_MS);
    const next = after(time, SESSION_DAYS * DAY_MS);
    const wanted = next < last ? next : last;
    if (Date.parse(wanted) - Date.parse(expires) >= EXTEND_EVERY_MS) {
      await env.DB.prepare("UPDATE sessions SET expires = ? WHERE token_hash = ?").bind(wanted, tokenHash).run();
      expires = wanted;
    }
  }
  // The spare key ("A session new to the notebook"). The notebook's service's holder counts only
  // while the deployment holds the secret for the key it is sealed to: a dead one counts as none.
  const spare = row.spare !== null && holdsServiceKey(env, row.spare_sk) ? { id: row.spare, sk: row.spare_sk } : null;
  let opened = row.opened;
  let neverNew = row.never_new === 1;
  if (open && opened === null) {
    // Open, and never marked as having opened: the code before step SK3 opened it (a deploy in
    // progress, or a rollback). It is taken up here as if it had opened now.
    opened = time;
    neverNew = spare === null;
    await env.DB.prepare("UPDATE sessions SET opened = ?, never_new = ? WHERE token_hash = ? AND opened IS NULL")
      .bind(opened, neverNew ? 1 : 0, tokenHash)
      .run();
  }
  // New to the notebook: seven days from when it first opened it, unless it is one that never is.
  const newUntil = !neverNew && opened !== null && after(opened, NEW_MS) > time ? after(opened, NEW_MS) : null;
  return {
    tokenHash,
    account: row.account,
    way: row.way,
    /** When the sign-in that made it happened. */
    created: row.created,
    expires,
    /** The device this session is attached to, or null. Null too once that device's entry is gone. */
    device: attached ? row.device : null,
    /** The device id the session last attached to, whether or not its entry still stands. */
    sessionDevice: row.device,
    open,
    notebook: row.notebook,
    kid: row.kid,
    proofHash: row.proof_hash,
    lists: row.lists,
    rev: row.rev,
    /** What the account holds, as read with `rev` (src/rows.js keeps both, in the batch that moves it). */
    rowCount: row.row_count,
    rowBytes: row.row_bytes,
    /** When the account was suspended, or null. Set only for a request that is answered even so (EVEN_SUSPENDED). */
    suspended: row.suspended,
    /** The notebook's service's holder, { id, sk }, if it has one that isn't dead; else null. */
    spare,
    /** True when the notebook has a service's holder at all, dead or not. */
    hasSpare: row.spare !== null,
    /** When the session first became open on the notebook, or null. */
    opened,
    /** True for a session that is never new. */
    neverNew,
    /**
     * The time until which this session is NEW TO THE NOTEBOOK, or null: it is open, the notebook
     * has a service's holder that isn't dead, and its seven days aren't up. What a session that is
     * new may not do is needNotNew's, below.
     */
    newUntil: open && spare ? newUntil : null,
    /**
     * True when the session may attach only to its own entry (POST /session/proof's rule
     * `own_entry`): the notebook has a live service's holder, and the session is new or has not
     * yet been open on this notebook.
     */
    ownEntryOnly: spare !== null && !neverNew && (opened === null || newUntil !== null),
    /** The one device id it has asked the spare key for and been answered, or null. */
    asked: row.asked,
    /** The token hash of a remembered session it named when it asked, or null. */
    was: row.was,
  };
}

/**
 * Refuses a session that is new to the notebook (the rule `new_session`,
 * with `until`, the time it stops being new). For the five things signing in
 * again can't undo: turning "End-to-end encryption" on, adding a holder,
 * adding or removing a way in, and approving a device. (The fifth, deleting
 * the account, isn't refused: it waits. src/waiting.js.)
 */
export function needNotNew(auth) {
  if (auth.newUntil !== null) notAllowed("new_session", { until: auth.newUntil });
  return auth;
}

/** Refuses a session that is signed in and no more. */
export function needOpen(auth) {
  if (!auth.open) refuse(403, "not_open", { kid: auth.kid });
  return auth;
}

/** Refuses an account that has no notebook yet. */
export function needNotebook(auth) {
  if (auth.kid === 0) refuse(409, "no_notebook");
  return auth;
}

/** Refuses a `kid` that isn't the account's current one. */
export function needCurrentKid(auth, kid) {
  if (kid !== auth.kid) refuse(409, "old_key", { kid: auth.kid });
}

/** Refuses a `lists` version that isn't the account's current one. */
export function needCurrentLists(auth, lists) {
  if (lists !== auth.lists) refuse(409, "lists_changed", { lists: auth.lists });
}

/**
 * The key proof: its SHA-256 must be the hash stored for the current kid,
 * compared in constant time. A wrong proof is counted against the session
 * that sent it, and the fifth ends that session. It is counted by session and
 * not by account on purpose: someone with a stolen sign-in could otherwise
 * lock the reader's own devices out by guessing, and guessing 32 bytes is out
 * of reach at any rate.
 *
 * `proof` has already been checked to be 32 bytes of base64url.
 */
export async function needProof(env, auth, proof) {
  const given = await sha256(fromBase64url(proof));
  if (sameDigest(given, fromBase64url(auth.proofHash))) return;
  const counted = await env.DB.prepare(
    "UPDATE sessions SET proof_failures = proof_failures + 1 WHERE token_hash = ? RETURNING proof_failures",
  )
    .bind(auth.tokenHash)
    .first();
  const failures = counted?.proof_failures ?? MAX_WRONG_PROOFS;
  if (failures >= MAX_WRONG_PROOFS) {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(auth.tokenHash).run();
    refuse(401, "sign_in", { reason: "wrong_proofs" });
  }
  refuse(403, "wrong_proof", { left: MAX_WRONG_PROOFS - failures });
}

/**
 * The statements that open a session for `kid`, attached to `device`. They
 * go in the same batch as what earned it.
 *
 * Opening is also where a session gets its standing ("A session new to the
 * notebook"). `time` is when; it becomes the session's `opened` if it had
 * none. `neverNew` is true where this opening makes the session one that is
 * never new: it set the notebook up, it came in by approval, or the notebook
 * has no service's holder that isn't dead as it opens. Where it is false the
 * session keeps whatever standing it had.
 *
 * `taking` is a remembered session it named (`was`; findRemembered, below),
 * or null. The session takes that one's standing, and the remembered one is
 * forgotten in the same batch. The batch fails (and the request is run
 * again) if the remembered one was taken a moment ago, so one remembered
 * session gives its standing once.
 */
export function openSession(env, auth, device, kid, { time, neverNew = false, taking = null }) {
  const db = env.DB;
  const open = db
    .prepare(
      `UPDATE sessions
          SET device = ?, open_kid = ?, proof_failures = 0, was = NULL,
              opened = MIN(COALESCE(opened, ?), ?), never_new = MAX(never_new, ?)
        WHERE token_hash = ?`,
    )
    .bind(device, kid, time, taking?.opened ?? time, neverNew || taking?.never_new === 1 ? 1 : 0, auth.tokenHash);
  if (!taking) return [open];
  return [
    db
      .prepare("INSERT INTO guard (ok) SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM remembered WHERE token_hash = ? AND account = ?)")
      .bind(taking.token_hash, auth.account),
    db.prepare("DELETE FROM remembered WHERE token_hash = ? AND account = ?").bind(taking.token_hash, auth.account),
    open,
  ];
}

/* ── Remembered sessions ("A session new to the notebook") ──────────────── */

const TOKEN = /^[A-Za-z0-9_-]{43}$/;

/** `was` in a request: left out (null), or the 43 characters of a session token. Anything else is malformed. */
export function needWas(value) {
  if (value === undefined || value === null) return null;
  return typeof value === "string" && TOKEN.test(value) ? value : refuse(400, "bad_request", { field: "was" });
}

/**
 * The statements that remember, and then delete, the sessions that ran out
 * by `time`: of one account, or of every account. A session is remembered
 * only if it had opened the notebook and was attached to a device; it is
 * kept with that entry and its standing, from the moment it ran out.
 */
export function rememberExpired(db, time, account = null) {
  const whose = account === null ? "" : " AND account = ?";
  const binds = account === null ? [time] : [time, account];
  return [
    db
      .prepare(
        `INSERT OR IGNORE INTO remembered (token_hash, account, device, opened, never_new, ended)
         SELECT token_hash, account, device, opened, never_new, expires FROM sessions
          WHERE expires <= ? AND device IS NOT NULL AND opened IS NOT NULL${whose}`,
      )
      .bind(...binds),
    db.prepare(`DELETE FROM sessions WHERE expires <= ?${whose}`).bind(...binds),
  ];
}

/**
 * The session this account's device names with `was`, if the service
 * remembers it: { token_hash, device, opened, never_new }, or null. Given the
 * token itself (a request's `was`) or its hash (one noted beside a session).
 * A session of the account that ran out and has not been swept yet is
 * remembered first, so a device is never new only because the hourly run
 * hasn't come round. One that names nothing is null, like one left out: a
 * guess learns nothing.
 */
export async function findRemembered(env, account, { token = null, tokenHash = null }, time) {
  const hash = tokenHash ?? (token ? await hashText(token) : null);
  if (!hash) return null;
  const answers = await env.DB.batch([
    ...rememberExpired(env.DB, time, account),
    env.DB.prepare("SELECT token_hash, device, opened, never_new FROM remembered WHERE token_hash = ? AND account = ? AND ended > ?").bind(
      hash,
      account,
      after(time, -REMEMBER_MS),
    ),
  ]);
  return answers.at(-1).results[0] ?? null;
}

/**
 * DELETE /session, from a signed-in session: ends this session and no other.
 * It is how a device that never joined the notebook signs out; one that has
 * joined signs out with DELETE /devices/<id>, which removes its entry too.
 */
export async function deleteSession({ request, env }) {
  // Answered for a suspended account too: its reader can still sign out.
  const auth = await authenticate(request, env, EVEN_SUSPENDED);
  await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(auth.tokenHash).run();
  return answer({});
}

/**
 * A request that changes something: the session, then the body (read once and
 * checked by `parse`, before anything is read from the database on its
 * account), then `step(auth, input)`, run again from a fresh read of the
 * session if the account moved under its batch (src/db.js).
 *
 * `need` is what the request asks of the session and its account before
 * anything else: needOpen where the interface says "open," needNotebook where
 * the account must have one. It is checked before the body is read, so a
 * device that has fallen behind a change of key is told "not_open" whatever
 * it sent, and never "too_large" or "bad_request" for a body it would only
 * send again.
 *
 * `options` is authenticate's: EVEN_SUSPENDED for the one changing request a
 * suspended account is still answered.
 */
export async function changing(request, env, parse, step, need = (auth) => auth, options = undefined) {
  // One reader for the first read and every later one, so the two can't come to differ.
  const read = async () => need(await authenticate(request, env, options));
  let auth = await read();
  const input = parse ? parse(await readJson(request)) : undefined;
  return transact(async (again) => {
    if (again) auth = await read();
    return step(auth, input);
  });
}
