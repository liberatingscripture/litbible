// Handing over the keyring: POST /keyring/service
// (STUDY-DESK-ENCRYPTION.md, "By the spare key," and "The service's
// interface": "The spare key").
//
// Under the default a new device signs in and asks the service for the
// notebook's key. This is that request, and it is one of the three places
// this service opens a spare key (the header of src/spare.js names all
// three, and has the rule: no person uses one, and no request returns a
// reader's key except, sealed, to that account's own session).
//
// WHAT IS CHECKED FIRST, in this order, the session before the body:
//
//   already_open    an open session has the key, and has no spare key to ask for;
//   no_notebook     the account has none;
//   fresh_sign_in   the session signed in more than ten minutes ago. A session
//                   that is signed in and no more lasts thirty days, and a
//                   token kept that long must not fetch a key weeks later;
//   gone / holder   the notebook has no service's holder, or a dead one;
//   exists / device the device id already has an entry;
//   one_device      the session has been answered for another device id.
//
// THEN the service opens its holder (the four checks), seals the keyring to
// the public key the device sent, as any sealed keyring is, records the
// hand-over, and answers. The session is not open until it joins
// (POST /devices), and the device checks the keyring before it does.
//
// THE RECORD OF HAND-OVERS is the reader's warning that someone has signed in
// and been given the key: every open session reads it with the device list
// (GET /devices), and no request removes one. A session that joins, reads,
// and signs itself out again still leaves it. The 20 newest for an account,
// each for at most 90 days (BVJ, 2026-11-30).
//
// THERE IS NO COUNT BY ACCOUNT, on purpose. One hand-over is all a stolen
// sign-in needs, so a count would stop nothing, and anyone with a stolen
// sign-in could use the count up and keep the reader's own new device out.
// What bounds it is the limit by address on beginning a sign-in, the ten
// minutes, and one device for a session.
//
// The keyring is the notebook's key. It is held here for the length of the
// request, sealed for the answer, and stored and logged nowhere.

import { answer, notAllowed, now, refuse } from "./http.js";
import { LIMITS, needBytes, needText, needUuid } from "./check.js";
import { commit, guard } from "./db.js";
import { FRESH_MINUTES, changing, findRemembered, needNotebook, needWas } from "./session.js";
import { Failed, SpareKeyFault, isPointText, loadServiceKey, openSpareKey, sealKeyringTo } from "./spare.js";

/** How long a hand-over is kept in the record. BVJ, 2026-11-30. */
export const HANDED_DAYS = 90;

const FRESH_MS = FRESH_MINUTES * 60 * 1000;

/** Signed in, not open, on an account with a notebook, and within ten minutes of the sign-in. Checked before the body is read. */
function need(auth) {
  if (auth.open) notAllowed("already_open");
  needNotebook(auth);
  if (Date.now() - Date.parse(auth.created) > FRESH_MS) notAllowed("fresh_sign_in");
  return auth;
}

/**
 * POST /keyring/service, from a session that is signed in and not open:
 * { device, public, platform, was? }. Answers { holder, keyring: { kid, enc, ct } }.
 */
export function postKeyringService({ request, env }) {
  return changing(
    request,
    env,
    (body) => {
      const input = {
        device: needUuid(body.device, "device"),
        public: needBytes(body.public, "public", LIMITS.pointBytes),
        platform: needText(body.platform, "platform", LIMITS.platformChars),
        was: needWas(body.was),
      };
      // The keyring is sealed to this key, so it must be a point on the curve, as every public key a client is given must be.
      if (!isPointText(input.public)) refuse(400, "bad_request", { field: "public" });
      return input;
    },
    async (auth, input) => {
      const db = env.DB;
      const time = now();
      // Read together, so the holder, the kid its keyring is current at, and the proof's hash belong to one moment.
      const [accounts, holders, entries, ways] = await db.batch([
        db.prepare("SELECT notebook, kid, proof_hash, lists FROM accounts WHERE id = ?").bind(auth.account),
        db
          .prepare("SELECT id, sk, record_enc, record_ct, keyring_kid, keyring_enc, keyring_ct FROM holders WHERE account = ? AND kind = 'service'")
          .bind(auth.account),
        db.prepare("SELECT 1 FROM devices WHERE account = ? AND id = ?").bind(auth.account, input.device),
        db.prepare("SELECT kind FROM ways WHERE id = ? AND account = ?").bind(auth.way ?? "", auth.account),
      ]);
      const account = accounts.results[0];
      const holder = holders.results[0];
      const serviceKey = holder ? await loadServiceKey(env, holder.sk) : null;
      // No service's holder, or one whose secret the deployment doesn't hold: the device offers the other ways.
      if (!serviceKey) refuse(410, "gone", { what: "holder" });
      if (entries.results.length) refuse(409, "exists", { what: "device" });
      // Only an answered request counts as the session's one device (set below, with the answer).
      if (auth.asked !== null && auth.asked !== input.device) notAllowed("one_device");

      let opened;
      try {
        opened = await openSpareKey({
          serviceKey,
          id: holder.id,
          notebook: account.notebook,
          kid: account.kid,
          proofHash: account.proof_hash,
          record: { enc: holder.record_enc, ct: holder.record_ct },
          keyring: { enc: holder.keyring_enc, ct: holder.keyring_ct },
        });
      } catch (error) {
        // A stored holder passed these checks when it was written and at every change of key
        // since. One that fails now is the service's fault, never the reader's.
        if (error instanceof Failed) throw new SpareKeyFault("a stored service's holder no longer passes its checks");
        throw error;
      }
      const sealed = await sealKeyringTo(input.public, opened.keyring);
      opened = null;

      // Asking again, for the same device, is answered again and writes nothing new: the first
      // answer may never have arrived.
      if (auth.asked === null) {
        const named = await findRemembered(env, auth.account, { token: input.was }, time);
        await commit(db, [
          // The key and the lists are as they were read: a change of key or a join a moment ago runs this again.
          guard(db, auth.account, { kid: account.kid, lists: account.lists }),
          // And the session is still there and still has asked for no device: of two requests at
          // once for two device ids, one is answered and the other is run again and refused.
          db.prepare("INSERT INTO guard (ok) SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM sessions WHERE token_hash = ? AND asked IS NULL)").bind(auth.tokenHash),
          // The device id it was answered for, and beside it the remembered session it named, whose
          // standing it takes when it joins and not before (src/session.js, openSession).
          db.prepare("UPDATE sessions SET asked = ?, was = ? WHERE token_hash = ?").bind(input.device, named?.token_hash ?? null, auth.tokenHash),
          db.prepare("INSERT INTO handovers (account, device, platform, through, at) VALUES (?, ?, ?, ?, ?)").bind(
            auth.account,
            input.device,
            input.platform,
            ways.results[0]?.kind ?? null,
            time,
          ),
          // The newest 20 are kept.
          db.prepare(
            `DELETE FROM handovers WHERE account = ? AND rowid NOT IN
               (SELECT rowid FROM handovers WHERE account = ? ORDER BY at DESC, rowid DESC LIMIT ?)`,
          ).bind(auth.account, auth.account, LIMITS.handovers),
        ]);
      }
      return answer({ holder: holder.id, keyring: { kid: holder.keyring_kid, enc: sealed.enc, ct: sealed.ct } });
    },
    need,
  );
}
