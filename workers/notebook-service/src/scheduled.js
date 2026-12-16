// What the service does on its own, every hour (the cron trigger in
// wrangler.jsonc): it carries out the requests that have waited their seven
// days (src/waiting.js), and it sweeps what ran out.
//
// TIMING, SAID PLAINLY. A request falls due exactly seven days after it was
// made. It is carried out by the first run after that, so up to an hour
// later, and later still if Cloudflare starts a run late or Apple can't be
// reached. Until a run has carried it out, it can be canceled. Nothing here
// acts on a request before its `due`.
//
// A request that can't be carried out (Apple is down, so a token can't be
// revoked) is left as it is and tried again next hour. The run goes on to the
// others, and its log line counts the ones held.
//
// WHAT IS SWEPT: sessions, approvals, and sign-in challenges that ran out.
// Each was already dead to every request (each read checks `expires`), so
// sweeping changes no answer; it only keeps an account that never returns
// from leaving rows behind.
//
// AND THE ACCOUNTS THAT NEVER SET UP A NOTEBOOK (BVJ, 2026-11-26; Audit 9,
// SEC9-3). An account is deleted when all three hold at once:
//   - it has no notebook (`kid` 0);
//   - no session of it is live (none with `expires` still ahead; a session
//     of an account with no notebook is never extended, so it lasts thirty
//     days from the sign-in that made it, or until sign-out); and
//   - it was made more than UNUSED_DAYS ago, or, if its notebook was
//     replaced, the replacement was. (A reader who started a new notebook
//     gets the same thirty days to set it up as a new account does.)
// The sweep reads the accounts that qualify, then deletes them with one
// statement that asks all three again, so an account that set up a
// notebook, or was signed in to, or was replaced, after it was read, stays
// (test/sweep-races.test.js). Apple first, as for every account that goes
// (src/waiting.js): an account with a refresh token from Apple is deleted
// only after Apple revokes it, and stays, counted as held, while Apple
// can't be reached or isn't configured here.
//
// AND, FOR THE SPARE KEY (step SK3):
//   - A session that ran out is REMEMBERED before it is swept, if it had
//     opened the notebook, so that its device isn't new to the notebook when
//     it comes back (src/session.js, rememberExpired). What is remembered is
//     forgotten 90 days on, and so is each hand-over in the record.
//   - RECORDS ARE MOVED TO THE CURRENT SERVICE KEY (moveSpareKeys, below).
//     When BVJ replaces the service's secret, each stored service's holder's
//     record still names the old key. Each run seals a few of them again for
//     the new one, by itself, until none names the old key; then BVJ removes
//     the old secret (RUNBOOK.md, "The service key"). No device does
//     anything, and no card, keyring, or notebook key is touched.
//
// AND, FOR THE SERVICE'S NOTICES (src/notices.js):
//   - A notice to one account is deleted 90 days after one of its devices
//     said it was shown. One never shown stays, a `suspended` notice stays
//     while its account is suspended, and a notice to every account stays
//     until BVJ removes it.
//   - A SUSPENDED ACCOUNT IS NEVER SWEPT as one that never set up a notebook:
//     nothing of a suspended account is deleted but by its reader's own
//     request. A request of theirs that falls due is still carried out.
//
// The one line a run logs holds counts and nothing else: no account, no id.

import { after, now } from "./http.js";
import { ProviderDown } from "./jwt.js";
import { idList } from "./db.js";
import { sweepNotices } from "./notices.js";
import { REMEMBER_DAYS, rememberExpired } from "./session.js";
import { HANDED_DAYS } from "./handover.js";
import { Failed, currentServiceKey, holdsServiceKey, loadServiceKey, moveRecord } from "./spare.js";
import { carryOutDelete, carryOutReplace, revokeApple } from "./waiting.js";

/** How many due requests one run carries out. The rest wait for the next run, oldest first. */
export const DUE_PER_RUN = 100;

/** How long an account with no notebook is kept once no session of it is live. BVJ, 2026-11-26. */
export const UNUSED_DAYS = 30;
const UNUSED_MS = UNUSED_DAYS * 24 * 60 * 60 * 1000;

/** How many accounts that never set up a notebook one run deletes. The rest wait for the next run, oldest first. */
export const UNUSED_PER_RUN = 100;

/**
 * True, inside a statement on `accounts`, while the account is one the sweep
 * deletes: no notebook, made (or replaced) before the cutoff, and no session
 * live at the time; and it isn't suspended. Binds: the cutoff, the time.
 */
const UNUSED = `accounts.kid = 0
   AND accounts.suspended IS NULL
   AND COALESCE(accounts.replaced, accounts.created) <= ?
   AND NOT EXISTS (SELECT 1 FROM sessions s WHERE s.account = accounts.id AND s.expires > ?)`;

/** True, inside a statement on `accounts`, while the account holds a refresh token from Apple. */
const HOLDS_APPLE = "EXISTS (SELECT 1 FROM apple_tokens t JOIN ways w ON w.id = t.way WHERE w.account = accounts.id)";

/**
 * Deletes the accounts that never set up a notebook, as of `time`. Returns
 * { deleted, held, failed }: `held` counts the accounts kept because Apple
 * couldn't revoke their tokens.
 */
export async function sweepUnused(env, time) {
  const cutoff = after(time, -UNUSED_MS);
  const out = { deleted: 0, held: 0, failed: 0 };
  const { results } = await env.DB.prepare(
    `SELECT id, ${HOLDS_APPLE} AS apple FROM accounts WHERE ${UNUSED} ORDER BY created, id LIMIT ?`,
  )
    .bind(cutoff, time, UNUSED_PER_RUN)
    .all();

  // The accounts without Apple's tokens: one statement, which asks again, of each, everything the
  // read above asked, and that no token from Apple has been kept for it since.
  const plain = results.filter((row) => !row.apple).map((row) => row.id);
  if (plain.length) {
    const gone = await env.DB.prepare(
      `DELETE FROM accounts WHERE id IN (SELECT value FROM json_each(?)) AND ${UNUSED} AND NOT ${HOLDS_APPLE} RETURNING id`,
    )
      .bind(idList(plain), cutoff, time)
      .all();
    out.deleted += gone.results.length;
  }

  // The accounts with them: Apple is told first, then the account goes only if it still qualifies.
  for (const { id } of results.filter((row) => row.apple)) {
    try {
      await revokeApple(env, id);
      const gone = await env.DB.prepare(`DELETE FROM accounts WHERE id = ? AND ${UNUSED} RETURNING id`)
        .bind(id, cutoff, time)
        .first();
      if (gone) out.deleted += 1;
    } catch (error) {
      if (error instanceof ProviderDown) out.held += 1;
      else {
        out.failed += 1;
        console.error(JSON.stringify({ at: now(), job: "scheduled", failure: error?.name ?? "Error" }));
      }
    }
  }
  return out;
}

/**
 * How many records one run moves to the current service key. It is small on
 * purpose. Moving one is an HPKE open, the record's own checks, and an HPKE
 * seal: about 1.5 to 2 ms of CPU, measured in workerd on a laptop
 * (2026-12-13; not measured on Cloudflare). Workers Free gives a run 10 ms,
 * and the run has its other work to do first. Three a run is 72 a day; the
 * rest wait, and the old secret stays until none does. README, "The spare
 * key," says when to raise it (on a paid plan, by a great deal).
 */
export const MOVES_PER_RUN = 3;

/**
 * Moves stored service's holders' records from an older service key to the
 * current one, as of this run. Returns counts and nothing else:
 *
 *   moved    sealed again for the current key in this run;
 *   failed   could not be (a record that no longer opens or checks; it is
 *            left as it is, and will be found at its next use);
 *   waiting  still sealed to an older key the deployment holds, after this
 *            run. BVJ removes an old secret only once this is 0;
 *   dead     sealed to a key the deployment holds no secret for.
 *
 * Each write carries its own condition: the record is still the one that was
 * read. A holder removed, replaced, or moved a moment ago is left alone.
 */
export async function moveSpareKeys(env) {
  const out = { moved: 0, failed: 0, waiting: 0, dead: 0 };
  const current = currentServiceKey(env);
  // The records on another key than the current one, by key: on one the deployment holds, they
  // wait to be moved; on one it doesn't, they are dead. (With no current key, every record is one or the other.)
  const { results: others } = await env.DB.prepare("SELECT sk, COUNT(*) AS n FROM holders WHERE kind = 'service' AND sk <> ? GROUP BY sk")
    .bind(current?.sk ?? 0)
    .all();
  const old = [];
  for (const { sk, n } of others) {
    if (holdsServiceKey(env, sk)) {
      old.push(sk);
      out.waiting += n;
    } else out.dead += n;
  }
  if (!current || !old.length) return out;

  const to = await loadServiceKey(env, current.sk);
  const { results } = await env.DB.prepare(
    `SELECT h.account, h.id, h.sk, h.record_enc, h.record_ct, a.notebook
       FROM holders h JOIN accounts a ON a.id = h.account
      WHERE h.kind = 'service' AND h.sk IN (SELECT value FROM json_each(?))
      ORDER BY h.sk, h.account LIMIT ?`,
  )
    .bind(idList(old), MOVES_PER_RUN)
    .all();
  for (const row of results) {
    try {
      const from = await loadServiceKey(env, row.sk);
      const moved = await moveRecord({ from, to, id: row.id, notebook: row.notebook, record: { enc: row.record_enc, ct: row.record_ct } });
      const done = await env.DB.prepare(
        "UPDATE holders SET sk = ?, record_enc = ?, record_ct = ? WHERE account = ? AND id = ? AND sk = ? AND record_ct = ?",
      )
        .bind(moved.sk, moved.enc, moved.ct, row.account, row.id, row.sk, row.record_ct)
        .run();
      if (done.meta.changes === 1) {
        out.moved += 1;
        out.waiting -= 1;
      }
    } catch (error) {
      // One record's failure never stops the run. Only its kind is logged.
      out.failed += 1;
      if (!(error instanceof Failed)) console.error(JSON.stringify({ at: now(), job: "scheduled", failure: error?.name ?? "Error" }));
    }
  }
  return out;
}

/** One run, as of `time`. Returns what it did, as counts. */
export async function runScheduled(env, time = now()) {
  const did = { deleted: 0, replaced: 0, canceled: 0, held: 0, failed: 0 };
  const { results } = await env.DB.prepare("SELECT account, what FROM waiting WHERE due <= ? ORDER BY due, account LIMIT ?")
    .bind(time, DUE_PER_RUN)
    .all();
  for (const { account, what } of results) {
    try {
      const done = what === "delete" ? await carryOutDelete(env, account, time) : await carryOutReplace(env, account, time);
      if (!done) did.canceled += 1;
      else if (what === "delete") did.deleted += 1;
      else did.replaced += 1;
    } catch (error) {
      // One request's failure never stops the run. ProviderDown is Apple; anything else is a fault
      // here, and only its kind is logged (src/index.js says why).
      if (error instanceof ProviderDown) did.held += 1;
      else {
        did.failed += 1;
        console.error(JSON.stringify({ at: now(), job: "scheduled", failure: error?.name ?? "Error" }));
      }
    }
  }

  const day = 24 * 60 * 60 * 1000;
  const [, sessions, approvals, challenges, remembered, handovers, notices] = await env.DB.batch([
    // The sessions that ran out: remembered first where they had opened the notebook, then swept.
    ...rememberExpired(env.DB, time),
    env.DB.prepare("DELETE FROM approvals WHERE expires <= ?").bind(time),
    env.DB.prepare("DELETE FROM challenges WHERE expires <= ?").bind(time),
    // What the spare key keeps for 90 days and no longer.
    env.DB.prepare("DELETE FROM remembered WHERE ended <= ?").bind(after(time, -REMEMBER_DAYS * day)),
    env.DB.prepare("DELETE FROM handovers WHERE at <= ?").bind(after(time, -HANDED_DAYS * day)),
    // A notice to one account, 90 days after it was shown.
    sweepNotices(env.DB, time),
  ]);
  const unused = await sweepUnused(env, time);
  did.failed += unused.failed;
  const swept = {
    sessions: sessions.meta.changes,
    approvals: approvals.meta.changes,
    challenges: challenges.meta.changes,
    accounts: unused.deleted,
    accountsHeld: unused.held,
    remembered: remembered.meta.changes,
    handovers: handovers.meta.changes,
    notices: notices.meta.changes,
  };
  // The spare key's records, moved to the current service key. Its own failure never fails the run.
  let spare;
  try {
    spare = await moveSpareKeys(env);
  } catch (error) {
    did.failed += 1;
    console.error(JSON.stringify({ at: now(), job: "scheduled", failure: error?.name ?? "Error" }));
    spare = null;
  }
  return { ...did, more: results.length === DUE_PER_RUN, swept, ...(spare ? { spare } : {}) };
}

/** The Worker's scheduled handler. */
export async function scheduled(_controller, env) {
  const started = Date.now();
  try {
    const did = await runScheduled(env);
    console.log(JSON.stringify({ at: now(), job: "scheduled", ...did, ms: Date.now() - started }));
  } catch (error) {
    console.error(JSON.stringify({ at: now(), job: "scheduled", failure: error?.name ?? "Error" }));
    throw error;
  }
}
