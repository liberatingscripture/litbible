// The account, the key proof, setting up, and saying a notice was shown
// (STUDY-DESK-ENCRYPTION.md, "The service's interface": "The account,"
// "Setting up," and "A notice from the service").

import { answer, notAllowed, now, refuse } from "./http.js";
import { LIMITS, needArray, needBytes, needCount, needDeviceEntry, needHolder, needUuid } from "./check.js";
import { commit, guard, idList } from "./db.js";
import {
  EVEN_SUSPENDED,
  authenticate,
  changing,
  findRemembered,
  needCurrentKid,
  needNotNew,
  needNotebook,
  needOpen,
  needProof,
  needWas,
  openSession,
} from "./session.js";
import { MAX_SHOWN_IDS, listNotices, markShown, noticeOut } from "./notices.js";
import { insertDevice, insertHolder, needRoomForHolders, needSyncedPasskeys } from "./lists.js";
import { currentServiceKey, needSpareKey } from "./spare.js";
import { wayOut } from "./signin.js";
import { waitingOut } from "./waiting.js";

/**
 * GET /account, from a signed-in session. A suspended account is answered
 * it too, with `suspended` and its notice, so a device can say why.
 */
export async function getAccount({ request, env }) {
  const auth = await authenticate(request, env, EVEN_SUSPENDED);
  // Read together, so the notices and whether the account is suspended belong to one moment.
  const [{ results }, waiting, account, notices] = await env.DB.batch([
    env.DB.prepare("SELECT id, kind, subject, syncs, created FROM ways WHERE account = ? ORDER BY created, id").bind(auth.account),
    env.DB.prepare("SELECT what, asked, due, platform, through, session FROM waiting WHERE account = ?").bind(auth.account),
    env.DB.prepare("SELECT replaced, replaced_platform, replaced_through, suspended FROM accounts WHERE id = ?").bind(auth.account),
    listNotices(env.DB, auth, now()),
  ]);
  const was = account.results[0];
  return answer({
    notebook: auth.notebook,
    kid: auth.kid,
    lists: auth.lists,
    // `new` is the time until which this session is new to the notebook, or null (src/session.js).
    session: { open: auth.open, device: auth.device, expires: auth.expires, new: auth.newUntil },
    ways: results.map(wayOut),
    // A request to delete the account or replace the notebook, while it waits (src/waiting.js).
    // Every session of the account is shown it, so every device of the reader's can say so.
    waiting: waitingOut(waiting.results[0], auth.tokenHash),
    // The last time the account's notebook was replaced, for a device that held the old one.
    replaced: was?.replaced ? { when: was.replaced, platform: was.replaced_platform, through: was.replaced_through } : null,
    // The service's current key, which a device seals a service's holder's record to: { sk, public },
    // or null where this deployment holds none (src/spare.js). A device reads it here each time.
    serviceKey: currentServiceKey(env),
    // What LIT Bible has to tell this reader, oldest first; always a list (src/notices.js says which).
    notices: notices.results.map(noticeOut),
    // When the account was suspended, or null. While it is, every request but five is refused `suspended`.
    suspended: was?.suspended ?? null,
  });
}

/**
 * Who may say a notice was shown: a session that is open and not new to the
 * notebook, or any signed-in session where the account has no notebook (no
 * session can be open there). Under the default a stolen sign-in opens the
 * notebook at once, so what warns the reader must be something a newcomer
 * can't put away: the rule of the record of hand-overs over again. Checked
 * before the body is read.
 */
function needMayMark(auth) {
  if (auth.kid === 0) return auth;
  return needNotNew(needOpen(auth));
}

/** `ids` in POST /notices/shown: 1 to MAX_SHOWN_IDS ids, each a UUID. One sent twice is marked once. */
function needShownIds(value) {
  const ids = needArray(value, "ids");
  if (ids.length < 1 || ids.length > MAX_SHOWN_IDS) refuse(400, "bad_request", { field: "ids" });
  return ids.map((id, i) => needUuid(id, `ids[${i}]`));
}

/**
 * POST /notices/shown, from a session that may mark: { ids: [...] }. Each id
 * that is a notice listed for this session, and not marked yet, is marked
 * shown now; any other is passed over, never refused, so the request tells
 * no one which ids exist. Answers the list as it then stands.
 *
 * The ids travel in the body and never in the address: a notice to one
 * account names that account, and an address is what a stored log would
 * keep. A suspended account is answered this too.
 *
 * "The session may mark" is checked and written as one step: the batch's
 * guard holds the account's key and lists as they were read, so a session
 * closed a moment ago (a change of key, its device removed) marks nothing,
 * is run again, and is told `not_open`.
 */
export function postNoticesShown({ request, env }) {
  return changing(
    request,
    env,
    (body) => ({ ids: needShownIds(body.ids) }),
    async (auth, { ids }) => {
      const time = now();
      const answers = await commit(env.DB, [
        guard(env.DB, auth.account, { kid: auth.kid, lists: auth.lists }),
        ...markShown(env.DB, auth.account, idList(ids), time),
        listNotices(env.DB, auth, time),
      ]);
      return answer({ notices: answers.at(-1).results.map(noticeOut) });
    },
    needMayMark,
    EVEN_SUSPENDED,
  );
}

/**
 * POST /session/proof, from a signed-in session: { device, kid, proof, was? }.
 * Checks, in order: the account has a notebook; `kid` is current; the proof;
 * the session may attach to that entry (`own_entry`); the device has an
 * entry. Then the session is open and attached to it.
 *
 * `own_entry` is the spare key's rule ("A session new to the notebook"). The
 * proof shows the notebook's key and not a device's own, and under the
 * default any session that signs in can have the key. So while the notebook
 * has a service's holder that isn't dead, a session that is new, or has not
 * yet been open on this notebook, attaches only to its own entry: the one it
 * is already attached to, the one it was handed the keyring for, or the one
 * a remembered session it names (`was`) was attached to. It is checked after
 * the proof, and before whether the device has an entry, so a session that
 * may not attach learns nothing of which ids are listed.
 *
 * An accepted proof is the moment a session takes over the standing of the
 * remembered session it names, and that one is forgotten.
 */
export function postProof({ request, env }) {
  return changing(
    request,
    env,
    (body) => ({
      device: needUuid(body.device, "device"),
      kid: needCount(body.kid, "kid", 1),
      proof: needBytes(body.proof, "proof", LIMITS.proofBytes),
      was: needWas(body.was),
    }),
    async (auth, { device, kid, proof, was }) => {
      needCurrentKid(auth, kid);
      await needProof(env, auth, proof);
      const time = now();
      const taking = await findRemembered(env, auth.account, was ? { token: was } : { tokenHash: auth.was }, time);
      if (auth.ownEntryOnly && ![auth.sessionDevice, auth.asked, taking?.device].includes(device)) notAllowed("own_entry");
      const entry = await env.DB.prepare("SELECT 1 FROM devices WHERE account = ? AND id = ?")
        .bind(auth.account, device)
        .first();
      if (!entry) refuse(410, "gone", { what: "device" });
      // The lists too: the entry just read must still stand when the session is attached to it,
      // or a device signed out a moment ago would keep a session that outlives its sign-out.
      await commit(env.DB, [
        guard(env.DB, auth.account, { kid, lists: auth.lists }),
        // A session that opens a notebook with no service's holder that isn't dead is never new.
        ...openSession(env, auth, device, kid, { time, neverNew: auth.spare === null, taking }),
      ]);
      return answer({ open: true, device, kid });
    },
    needNotebook,
  );
}

/**
 * POST /notebook, from a signed-in session: the first device sets up.
 * { notebook, proofHash, device: { id, card, keyring }, holders: [...] },
 * everything sealed under kid 1. Under the default the one holder is the
 * service's, which the service opens and checks against `proofHash` first.
 *
 * "The account has no notebook" is checked and written as one step: the
 * batch's guard holds the account at kid 0, so of two devices setting up at
 * once the second is rolled back, run again, and told "already_set_up".
 */
export function postNotebook({ request, env }) {
  return changing(
    request,
    env,
    (body) => {
      const input = {
        notebook: needUuid(body.notebook, "notebook"),
        proofHash: needBytes(body.proofHash, "proofHash", LIMITS.proofBytes),
        device: needDeviceEntry(body.device, "device"),
        holders: needArray(body.holders, "holders").map((holder, i) => needHolder(holder, `holders[${i}]`)),
      };
      const { holders } = input;
      if (holders.length < 1) notAllowed("holder_needed");
      needRoomForHolders(holders.length);
      if (holders.filter((h) => h.kind === "recovery").length > 1) notAllowed("one_recovery");
      if (holders.filter((h) => h.kind === "service").length > 1) notAllowed("one_service");
      if (new Set([input.notebook, input.device.id, ...holders.map((h) => h.id)]).size !== holders.length + 2) {
        notAllowed("distinct_ids");
      }
      const credentials = holders.filter((h) => h.kind === "passkey").map((h) => h.credential);
      if (new Set(credentials).size !== credentials.length) notAllowed("one_holder_per_passkey");
      return { ...input, credentials };
    },
    async (auth, { notebook, proofHash, device, holders, credentials }) => {
      await needSyncedPasskeys(env.DB, auth.account, credentials);
      const time = now();
      const kid = 1;
      // The spare key: a service's holder is opened and checked before anything is stored (src/spare.js).
      for (const holder of holders.filter((h) => h.kind === "service")) {
        await needSpareKey(env, { holder, notebook, kid, proofHash, sent: true });
      }
      await commit(env.DB, [
        // The lists too: a passkey read a moment ago as one of the account's ways in must still
        // be one when its holder is stored, and removing a way in moves the lists (src/ways.js).
        guard(env.DB, auth.account, { kid: 0, lists: auth.lists }),
        env.DB.prepare("UPDATE accounts SET notebook = ?, kid = ?, proof_hash = ?, lists = lists + 1 WHERE id = ?").bind(
          notebook,
          kid,
          proofHash,
          auth.account,
        ),
        insertDevice(env.DB, auth.account, device, { kid, how: "setup", time }),
        ...holders.map((holder) => insertHolder(env.DB, auth.account, holder, { kid, by: device.id, time })),
        // The session that sets a notebook up is never new to it.
        ...openSession(env, auth, device.id, kid, { time, neverNew: true }),
      ]);
      return answer({ notebook, kid, lists: auth.lists + 1, session: { open: true, device: device.id } });
    },
    // The table's first check, made before the body is read: an account that has a notebook
    // is told so whatever the second setup sent.
    (auth) => (auth.kid === 0 ? auth : refuse(409, "already_set_up", { notebook: auth.notebook })),
  );
}
