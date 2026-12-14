// Devices and holders
// (STUDY-DESK-ENCRYPTION.md, "The service's interface": "Devices and holders").

import { after, answer, notAllowed, now, refuse } from "./http.js";
import { LIMITS, isUuid, needBytes, needCard, needCount, needDeviceEntry, needHolder, needKeyring, needUuid } from "./check.js";
import { commit, guard } from "./db.js";
import {
  authenticate,
  changing,
  findRemembered,
  needCurrentKid,
  needCurrentLists,
  needNotNew,
  needNotebook,
  needOpen,
  needProof,
  openSession,
} from "./session.js";
import { HANDED_DAYS } from "./handover.js";
import { holdsServiceKey, needSpareKey } from "./spare.js";
import {
  deviceOut,
  holderCardOut,
  holderRecordOut,
  insertDevice,
  insertHolder,
  keyringOut,
  moveLists,
  needRoomForDevice,
  needRoomForHolders,
  needSyncedPasskeys,
  readLists,
} from "./lists.js";

/**
 * GET /holders, from a signed-in session: what a new device needs in order
 * to come in through a holder. Each holder's record and sealed keyring, and
 * no cards. This is all a session that has not proved the key is given. A
 * service's holder is answered by its id, its service key, and whether it is
 * dead, and nothing sealed: a device asks for the spare key with
 * POST /keyring/service (src/handover.js).
 */
export async function getHolders({ request, env }) {
  const auth = await authenticate(request, env);
  const { results } = await env.DB.prepare(
    `SELECT id, kind, credential, sk, record_nonce, record_ct, keyring_kid, keyring_enc, keyring_ct
       FROM holders WHERE account = ? ORDER BY added, id`,
  )
    .bind(auth.account)
    .all();
  const holds = (sk) => holdsServiceKey(env, sk);
  return answer({ holders: results.map((row) => holderRecordOut(row, holds)) });
}

/** GET /keyring?device=<id>, from a signed-in session: that device's sealed keyring, or "not_found". */
export async function getKeyring({ request, env, url }) {
  const auth = await authenticate(request, env);
  const device = url.searchParams.get("device");
  if (!isUuid(device)) refuse(400, "bad_request", { field: "device" });
  const row = await env.DB.prepare(
    "SELECT keyring_kid, keyring_enc, keyring_ct FROM devices WHERE account = ? AND id = ?",
  )
    .bind(auth.account, device)
    .first();
  if (!row) refuse(404, "not_found", { what: "keyring" });
  return answer({ device, keyring: keyringOut(row) });
}

/**
 * POST /devices, from a signed-in session: a device that came in through a
 * holder joins. { kid, proof, holder, device: { id, card, keyring } }.
 * Checks, in order: `kid` is current; the proof; the holder exists; no entry
 * has the device's id.
 *
 * A device that was handed the spare key names the service's holder, and is
 * listed as added by `service`. Nothing else is checked of it: the proof
 * shows the key, as it does for a device that came in through any holder.
 *
 * Joining is where a session first opens the notebook, so it is where its
 * seven days as "new to the notebook" begin, unless the notebook has no
 * service's holder that isn't dead, or the session named a remembered one
 * when it asked for the spare key (`was`), whose standing it now takes.
 */
export function postDevices({ request, env }) {
  return changing(
    request,
    env,
    (body) => ({
      kid: needCount(body.kid, "kid", 1),
      proof: needBytes(body.proof, "proof", LIMITS.proofBytes),
      holder: needUuid(body.holder, "holder"),
      device: needDeviceEntry(body.device, "device"),
    }),
    async (auth, { kid, proof, holder, device }) => {
      needCurrentKid(auth, kid);
      await needProof(env, auth, proof);
      const lists = await readLists(env.DB, auth.account);
      const through = lists.holders.find((h) => h.id === holder);
      if (!through) refuse(410, "gone", { what: "holder" });
      if (lists.devices.some((d) => d.id === device.id)) refuse(409, "exists", { what: "device" });
      needRoomForDevice(lists.devices.length);
      const time = now();
      const taking = await findRemembered(env, auth.account, { tokenHash: auth.was }, time);
      await commit(env.DB, [
        guard(env.DB, auth.account, { kid, lists: auth.lists }),
        insertDevice(env.DB, auth.account, device, { kid, how: through.kind, by: through.id, time }),
        moveLists(env.DB, auth.account),
        ...openSession(env, auth, device.id, kid, { time, neverNew: auth.spare === null, taking }),
      ]);
      return answer({ kid, lists: auth.lists + 1, session: { open: true, device: device.id } });
    },
    needNotebook,
  );
}

/**
 * GET /devices, from an open session: both lists, with their cards, and
 * `handed`, the record of hand-overs: each time the service handed the
 * keyring to a signed-in session, the 20 newest of the last 90 days, oldest
 * first. Every device of the reader's announces them, and no request
 * removes one.
 */
export async function getDevices({ request, env }) {
  const auth = needOpen(await authenticate(request, env));
  const holds = (sk) => holdsServiceKey(env, sk);
  // Read together, so the lists and the version they are answered under belong to one moment.
  const [account, devices, holders, handed] = await env.DB.batch([
    env.DB.prepare("SELECT kid, lists FROM accounts WHERE id = ?").bind(auth.account),
    env.DB.prepare(
      `SELECT id, card_kid, card_nonce, card_ct, added, added_how, added_by, seen
         FROM devices WHERE account = ? ORDER BY added, id`,
    ).bind(auth.account),
    env.DB.prepare(
      `SELECT id, kind, credential, sk, card_kid, card_nonce, card_ct, added, added_by
         FROM holders WHERE account = ? ORDER BY added, id`,
    ).bind(auth.account),
    env.DB.prepare("SELECT device, at, through, platform FROM handovers WHERE account = ? AND at > ? ORDER BY at, rowid").bind(
      auth.account,
      after(now(), -HANDED_DAYS * 24 * 60 * 60 * 1000),
    ),
  ]);
  return answer({
    kid: account.results[0].kid,
    lists: account.results[0].lists,
    devices: devices.results.map(deviceOut),
    holders: holders.results.map((row) => holderCardOut(row, holds)),
    handed: handed.results.map((row) => ({ device: row.device, when: row.at, through: row.through, platform: row.platform })),
  });
}

/**
 * PUT /devices/<id>, from an open session, for its own device only:
 * { lists, kid, card, keyring? }. A rename sends a new card; a new device key
 * (the passphrase lock, later) sends a new sealed keyring with it.
 */
export function putDevice({ request, env, params }) {
  return changing(
    request,
    env,
    (body) => ({
      lists: needCount(body.lists, "lists", 1),
      kid: needCount(body.kid, "kid", 1),
      card: needCard(body.card, "card"),
      keyring: body.keyring === undefined || body.keyring === null ? null : needKeyring(body.keyring, "keyring"),
    }),
    async (auth, { lists, kid, card, keyring }) => {
      if (params.id !== auth.device) notAllowed("own_device");
      needCurrentLists(auth, lists);
      needCurrentKid(auth, kid);
      const where = "WHERE account = ? AND id = ?";
      await commit(env.DB, [
        guard(env.DB, auth.account, { kid, lists }),
        keyring
          ? env.DB.prepare(
              `UPDATE devices SET card_kid = ?, card_nonce = ?, card_ct = ?, keyring_kid = ?, keyring_enc = ?, keyring_ct = ? ${where}`,
            ).bind(kid, card.nonce, card.ct, kid, keyring.enc, keyring.ct, auth.account, auth.device)
          : env.DB.prepare(`UPDATE devices SET card_kid = ?, card_nonce = ?, card_ct = ? ${where}`).bind(
              kid,
              card.nonce,
              card.ct,
              auth.account,
              auth.device,
            ),
        moveLists(env.DB, auth.account),
      ]);
      return answer({ lists: lists + 1 });
    },
    needOpen,
  );
}

/**
 * DELETE /devices/<id>, from a session attached to that device: signing out.
 * The entry, its sealed keyring, and the device's sessions are removed. The
 * key doesn't change: signing out is the reader's own act on a device they
 * hold. The session need not be open, so a device can still sign out after a
 * change of key it has not caught up with.
 *
 * Signing out forgets the sessions it ends, and every session the service
 * remembered for that entry: a device that signs itself out and in again is
 * new to the notebook, with nothing of its old standing to name.
 */
export function deleteDevice({ request, env, params }) {
  return changing(request, env, null, async (auth) => {
    if (!auth.sessionDevice || params.id !== auth.sessionDevice) notAllowed("own_device");
    // An entry already gone (removed by another device) leaves only the sessions to end.
    const listed = auth.device !== null;
    await commit(env.DB, [
      guard(env.DB, auth.account, { lists: auth.lists }),
      env.DB.prepare("DELETE FROM devices WHERE account = ? AND id = ?").bind(auth.account, params.id),
      env.DB.prepare("DELETE FROM sessions WHERE account = ? AND device = ?").bind(auth.account, params.id),
      env.DB.prepare("DELETE FROM remembered WHERE account = ? AND device = ?").bind(auth.account, params.id),
      ...(listed ? [moveLists(env.DB, auth.account)] : []),
    ]);
    return answer({ lists: auth.lists + (listed ? 1 : 0) });
  });
}

/**
 * POST /holders, from an open session: a way back is added without a change
 * of key (a first recovery code, or a passkey when "follows my account" is
 * turned on). { lists, kid, holder: { id, kind, credential?, sk?, record, card, keyring } }.
 *
 * Kind `service` is how "End-to-end encryption" is turned off: the device
 * makes a service's holder, the service opens and checks it against the
 * hash it holds, and the key doesn't change. A notebook has one at most: it
 * is `exists` with `what: "service"` where the notebook has one that isn't
 * dead, and a dead one is replaced by the new one in the same step. Every
 * session open as a service's holder is added is marked as never new, since
 * each was open on the notebook when it had none.
 *
 * A session that is new to the notebook adds no holder (`new_session`),
 * whatever it sent.
 */
export function postHolders({ request, env }) {
  return changing(
    request,
    env,
    (body) => ({
      lists: needCount(body.lists, "lists", 1),
      kid: needCount(body.kid, "kid", 1),
      holder: needHolder(body.holder, "holder"),
    }),
    async (auth, { lists, kid, holder }) => {
      needCurrentLists(auth, lists);
      needCurrentKid(auth, kid);
      const existing = (await readLists(env.DB, auth.account)).holders;
      if (existing.some((h) => h.id === holder.id)) refuse(409, "exists", { what: "holder" });
      if (holder.kind === "recovery" && existing.some((h) => h.kind === "recovery")) {
        refuse(409, "exists", { what: "recovery" });
      }
      if (holder.kind === "passkey") {
        await needSyncedPasskeys(env.DB, auth.account, [holder.credential]);
        if (existing.some((h) => h.credential === holder.credential)) refuse(409, "exists", { what: "passkey" });
      }
      // A service's holder the notebook already has: one that isn't dead stands, and a dead one gives way.
      const service = holder.kind === "service";
      const old = service ? existing.filter((h) => h.kind === "service") : [];
      if (old.some((h) => holdsServiceKey(env, h.sk))) refuse(409, "exists", { what: "service" });
      needRoomForHolders(existing.length - old.length + 1);
      const time = now();
      // Opened and checked before anything is stored, against the hash the service holds (src/spare.js).
      if (service) await needSpareKey(env, { holder, notebook: auth.notebook, kid, proofHash: auth.proofHash, sent: true });
      await commit(env.DB, [
        guard(env.DB, auth.account, { kid, lists }),
        ...old.map((h) => env.DB.prepare("DELETE FROM holders WHERE account = ? AND id = ?").bind(auth.account, h.id)),
        insertHolder(env.DB, auth.account, holder, { kid, by: auth.device, time }),
        ...(service
          ? [
              env.DB.prepare(
                `UPDATE sessions SET never_new = 1, opened = COALESCE(opened, ?)
                  WHERE account = ? AND open_kid = ? AND expires > ?
                    AND device IN (SELECT id FROM devices WHERE account = ?)`,
              ).bind(time, auth.account, kid, time, auth.account),
            ]
          : []),
        moveLists(env.DB, auth.account),
      ]);
      return answer({ lists: lists + 1 });
    },
    (auth) => needNotNew(needOpen(auth)),
  );
}
