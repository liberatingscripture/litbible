// Changing the key
// (STUDY-DESK-ENCRYPTION.md, "Removing a device, and changing the key," and
// "The service's interface": "Changing the key").
//
// One request carries the whole change, and it is applied all at once or not
// at all: the new kid, the new proof's hash, every kept device's and holder's
// card and keyring sealed under the new key, the entries to remove, and any
// new holder. Removing a device, switching to "this device only," replacing a
// passkey, and making a new recovery code are all this one request.
//
// THE SPARE KEY ("The service's interface," "The spare key"). Naming the
// service's holder in `removeHolders` is how "End-to-end encryption" is
// turned on: the new key is sealed to every kept device and holder, and the
// service never gets it. Keeping the service's holder is the default going
// on, and then the service opens the new keyring sealed to it and checks it
// (src/spare.js) before anything is stored, so a change of key that would
// leave the spare key unable to open the notebook is refused whole. A kept
// holder that is dead is stored unchecked, since the service can't open it.
//
// A session that is new to the notebook may change the key to remove a
// device, and nothing more: it can't turn the option on, and it can't bring
// a holder of its own (`new_session`). And a device it removes keeps its
// standing: the removed sessions that weren't new themselves are remembered,
// so the reader's devices come back as they were (src/session.js).

import { after, answer, notAllowed, now } from "./http.js";
import { LIMITS, needArray, needBytes, needCount, needDeviceEntry, needDistinct, needHolder, needKeptHolder, needUuid } from "./check.js";
import { commit, guard, idList } from "./db.js";
import { changing, needCurrentKid, needCurrentLists, needNotNew, needOpen } from "./session.js";
import { insertHolder, needRoomForHolders, needSyncedPasskeys, readLists } from "./lists.js";
import { NEW_DAYS, holdsServiceKey, needSpareKey } from "./spare.js";

const list = (value, field, each) => needArray(value ?? [], field).map((item, i) => each(item, `${field}[${i}]`));

function parse(body) {
  const input = {
    kid: needCount(body.kid, "kid", 1),
    lists: needCount(body.lists, "lists", 1),
    proofHash: needBytes(body.proofHash, "proofHash", LIMITS.proofBytes),
    devices: list(body.devices, "devices", needDeviceEntry),
    holders: list(body.holders, "holders", needKeptHolder),
    newHolders: list(body.newHolders, "newHolders", needHolder),
    removeDevices: list(body.removeDevices, "removeDevices", needUuid),
    removeHolders: list(body.removeHolders, "removeHolders", needUuid),
  };
  // No id may be named twice, in one list or across "kept" and "removed".
  needDistinct([...input.devices.map((d) => d.id), ...input.removeDevices], "devices");
  needDistinct(
    [...input.holders.map((h) => h.id), ...input.newHolders.map((h) => h.id), ...input.removeHolders],
    "holders",
  );
  return input;
}

/** True when the two lists hold the same ids, each once. */
const sameIds = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

/** POST /notebook/key, from an open session. */
export function postNotebookKey({ request, env }) {
  return changing(request, env, parse, change, needOpen);

  async function change(auth, input) {
    const { kid, lists, proofHash, devices, holders, newHolders, removeDevices, removeHolders } = input;
    needCurrentKid(auth, kid);
    needCurrentLists(auth, lists);

    // Every device on the service is in exactly one of "kept" and "removed," and so is every
    // holder: a device the caller never saw can't be kept by accident or dropped in silence.
    const stored = await readLists(env.DB, auth.account);

    // A session that is new: the body says whether its rule applies. Turning the option on (the
    // live service's holder among the removed) and bringing any holder are refused; a change of
    // key that only removes a device goes on.
    const live = (h) => h.kind === "service" && holdsServiceKey(env, h.sk);
    if (newHolders.length > 0 || stored.holders.some((h) => live(h) && removeHolders.includes(h.id))) needNotNew(auth);

    const named = [...devices.map((d) => d.id), ...removeDevices];
    if (!sameIds(named, stored.devices.map((d) => d.id))) notAllowed("every_device");
    const namedHolders = [...holders.map((h) => h.id), ...removeHolders];
    if (!sameIds(namedHolders, stored.holders.map((h) => h.id))) notAllowed("every_holder");

    if (!devices.some((d) => d.id === auth.device)) notAllowed("keep_own_device");

    // What the holder list will be afterward: the kept ones as they are stored, and the new ones.
    const kept = stored.holders.filter((h) => !removeHolders.includes(h.id));
    const remaining = [...kept, ...newHolders];
    // A dead service's holder is still a holder here: a change of key keeps it like any other.
    if (remaining.length < 1) notAllowed("holder_needed");
    needRoomForHolders(remaining.length);
    if (remaining.filter((h) => h.kind === "recovery").length > 1) notAllowed("one_recovery");
    if (remaining.filter((h) => h.kind === "service").length > 1) notAllowed("one_service");
    const credentials = remaining.filter((h) => h.kind === "passkey").map((h) => h.credential);
    if (new Set(credentials).size !== credentials.length) notAllowed("one_holder_per_passkey");
    // A new holder's id can't be one the service already has: every stored holder is named as
    // kept or removed (above), and parse() refused any id named twice.
    await needSyncedPasskeys(
      env.DB,
      auth.account,
      newHolders.filter((h) => h.kind === "passkey").map((h) => h.credential),
    );

    const db = env.DB;
    const next = kid + 1;
    const time = now();

    // The spare key, checked before anything is stored: a new service's holder as at setup, and a
    // kept one's new keyring against the stored record, the next kid, and the new proof's hash.
    for (const holder of newHolders.filter((h) => h.kind === "service")) {
      await needSpareKey(env, { holder, notebook: auth.notebook, kid: next, proofHash, sent: true });
    }
    const keptSpare = kept.find(live);
    if (keptSpare) {
      const row = await db.prepare("SELECT sk, record_enc, record_ct FROM holders WHERE account = ? AND id = ?").bind(auth.account, keptSpare.id).first();
      // Gone or dead a moment ago: the batch's guard will say so, or the next try will.
      if (row && holdsServiceKey(env, row.sk)) {
        const sent = holders.find((h) => h.id === keptSpare.id);
        await needSpareKey(env, {
          holder: { id: keptSpare.id, sk: row.sk, record: { enc: row.record_enc, ct: row.record_ct }, keyring: sent.keyring },
          notebook: auth.notebook,
          kid: next,
          proofHash,
          sent: false,
        });
      }
    }
    // Whether the notebook has a service's holder that isn't dead once the change is made.
    const spareAfter = remaining.some(live) || newHolders.some((h) => h.kind === "service");
    const removed = idList(removeDevices);
    const reseal = (table, entry) =>
      db
        .prepare(
          `UPDATE ${table} SET card_kid = ?, card_nonce = ?, card_ct = ?, keyring_kid = ?, keyring_enc = ?, keyring_ct = ?
            WHERE account = ? AND id = ?`,
        )
        .bind(next, entry.card.nonce, entry.card.ct, next, entry.keyring.enc, entry.keyring.ct, auth.account, entry.id);

    await commit(db, [
      guard(db, auth.account, { kid, lists }),
      db.prepare("UPDATE accounts SET kid = ?, proof_hash = ?, lists = lists + 1 WHERE id = ?").bind(next, proofHash, auth.account),
      // Removed devices lose their entries, their sealed keyrings, and their sessions.
      db.prepare("DELETE FROM devices WHERE account = ? AND id IN (SELECT value FROM json_each(?))").bind(auth.account, removed),
      // What becomes of those sessions' standing depends on who removes them. From a session that
      // is new, a removed session that wasn't new itself is remembered, so its device comes back
      // as it was and a newcomer gains nothing by removing the reader's devices. From any other,
      // the removed devices' remembered sessions are forgotten with them: that is how a reader
      // takes a lost device's standing away.
      auth.newUntil !== null
        ? db
            .prepare(
              `INSERT OR REPLACE INTO remembered (token_hash, account, device, opened, never_new, ended)
               SELECT token_hash, account, device, opened, never_new, ? FROM sessions
                WHERE account = ? AND device IN (SELECT value FROM json_each(?))
                  AND opened IS NOT NULL AND (never_new = 1 OR opened <= ?)`,
            )
            .bind(time, auth.account, removed, after(time, -NEW_DAYS * 24 * 60 * 60 * 1000))
        : db.prepare("DELETE FROM remembered WHERE account = ? AND device IN (SELECT value FROM json_each(?))").bind(auth.account, removed),
      db.prepare("DELETE FROM sessions WHERE account = ? AND device IN (SELECT value FROM json_each(?))").bind(auth.account, removed),
      // Removed holders go before new ones arrive, so "one recovery" and "one for a passkey" hold throughout.
      db.prepare("DELETE FROM holders WHERE account = ? AND id IN (SELECT value FROM json_each(?))").bind(auth.account, idList(removeHolders)),
      ...devices.map((device) => reseal("devices", device)),
      ...holders.map((holder) => reseal("holders", holder)),
      ...newHolders.map((holder) => insertHolder(db, auth.account, holder, { kid: next, by: auth.device, time })),
      // No approval crosses a change of key.
      db.prepare("DELETE FROM approvals WHERE account = ?").bind(auth.account),
      // The caller's session stays open, for the new kid. Every other session proved an older one.
      // It is never new from here on if it is now open on a notebook with no service's holder that
      // isn't dead, or if it has just added one where there was none.
      db.prepare("UPDATE sessions SET open_kid = ?, never_new = MAX(never_new, ?) WHERE token_hash = ?").bind(
        next,
        !spareAfter || newHolders.some((h) => h.kind === "service") ? 1 : 0,
        auth.tokenHash,
      ),
    ]);
    return answer({ kid: next, lists: lists + 1 });
  }
}
