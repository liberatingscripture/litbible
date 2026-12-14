// src/lib/desk-account.mjs
//
// What an account page does with the notebook's key: setting the notebook
// up, joining it (by the spare key, by passkey, by recovery code, by
// approval from either side), reading who can open it, renaming and
// removing devices, turning "End-to-end encryption" on and off, a first and
// a new recovery code, turning "follows my account" on and off, and signing
// a device out. STUDY-DESK-ENCRYPTION.md is the rule for each, by the
// section each function names, and desk-crypto.mjs does the sealing.
//
// A model, not a page: it holds no state and touches no storage or DOM.
// Every function is handed `call` (the service, as in
// desk-account-session.mjs) and what the device holds (`device`, its key
// pairs; `held`, its keyring, in memory), and hands back what the device
// must now keep. The page (src/scripts/desk/account/) stores, links, and
// draws.
//
// Rules a wrong edit here makes unsafe:
//   - The device checks; the service is never asked to vouch. A keyring is
//     kept only after openHolder's four checks, acceptGrant's, or, for one
//     the service handed over (the default), acceptHandOver's.
//   - What a holder is, its card says (readHolderList): the `kind` the
//     service lists beside it decides nothing, and neither does `dead`
//     unless the card opens as the service's. So the service can't turn
//     "End-to-end encryption" off by listing an entry.
//   - A card that doesn't open under a key this device holds is shown as
//     unknown and REMOVED at the next change of key, never kept on trust.
//   - A recovery code is handed to `keep` BEFORE the request that makes it
//     real, so a crash between the two never leaves a holder whose code no
//     one saw. The caller shows it only after the request is accepted.
//   - A PRF output and a recovery code are used and dropped: nothing here
//     returns one but the code it has just made.

import {
  Refusal,
  acceptGrant,
  acceptHandOver,
  approvalKeys,
  approvalRequestMac,
  checkApprovalRequest,
  codeKey,
  deviceCard,
  firstKeyring,
  fromBase64url,
  generateDeviceKey,
  generateKeyPair,
  generateSigningKey,
  holderCard,
  holderRecord,
  keyOf,
  keyProof,
  keyProofHash,
  makeGrant,
  newId,
  nextKeyring,
  openDeviceCard,
  openHolder,
  openHolderCard,
  passkeyKey,
  randomBytes,
  readHolderList,
  resealDeviceCard,
  resealHolderCard,
  sealDeviceCard,
  sealHolderCard,
  sealHolderRecord,
  sealKeyring,
  sealServiceHolderRecord,
  toBase64url,
} from "./desk-crypto.mjs";
import { AccountRefusal, PLATFORM, must } from "./desk-account-session.mjs";

export { AccountRefusal, PLATFORM };

const b64 = toBase64url;
const un = fromBase64url;
const isoNow = () => new Date().toISOString();

const wireSealed = ({ nonce, ct }) => ({ nonce: b64(nonce), ct: b64(ct) });
const wireKeyring = ({ enc, ct }) => ({ enc: b64(enc), ct: b64(ct) });
const sealedBytes = ({ nonce, ct }) => ({ nonce: un(nonce), ct: un(ct) });
const keyringBytes = ({ enc, ct }) => ({ enc: un(enc), ct: un(ct) });

/**
 * A step that can't go on, for a reason the page words. `why` is one of:
 *   "wrongCode"       the recovery code doesn't open this notebook
 *   "noRecovery"      the notebook has no recovery code to enter
 *   "holderBroken"    a holder opened and then failed a check (2 to 4): the
 *                     device keeps nothing and offers the other ways in
 *   "approvalGone"    the approval ran out, or never was
 *   "approvalForged"  an approval's MAC doesn't verify: not from a device
 *                     that saw the code
 *   "ownCard"         this device's own card doesn't open, so it won't
 *                     change the key
 *   "holderNeeded"    the change would leave nothing that can open the
 *                     notebook
 *   "behind"          the service's current key is newer than this
 *                     device's keyring: catch up, then start again
 *   "handOverBroken"  the keyring the service handed over failed a check:
 *                     the device keeps nothing and offers the other ways in
 *   "serviceKey"      the service's key isn't one a holder can be sealed to
 *   "unknownKind"     a holder of a kind this version doesn't know opens the
 *                     notebook, so this version can't promise that only the
 *                     reader's devices and secrets do
 *   "noSpareKey"      this deployment keeps no spare key, so "End-to-end
 *                     encryption" can't be turned off here
 */
export class AccountStop extends Error {
  constructor(why, cause) {
    super(`account: ${why}`);
    this.name = "AccountStop";
    this.why = why;
    if (cause) this.cause = cause;
  }
}

/* ── A device ───────────────────────────────────────────────────────────── */

/**
 * A device that has joined nothing: an id and its two key pairs, the
 * private halves CryptoKeys that can't be read out (the spec's "The
 * website"). `name` is what its card starts with.
 */
export async function newDevice({ name, platform = PLATFORM } = {}) {
  return { id: newId(), key: await generateDeviceKey(), sign: await generateSigningKey(), name, platform };
}

/** The key proof for a keyring's current key, as a request carries it. */
export const proofOf = async (held) => b64(await keyProof(keyOf(held, held.current)));
const proofHashOf = async (held) => b64(await keyProofHash(await keyProof(keyOf(held, held.current))));

const current = (held) => ({ notebookKey: keyOf(held, held.current), kid: held.current });

async function cardFor(device, held, now) {
  const card = deviceCard({ public: device.key.public, sign: device.sign.public, name: device.name, platform: device.platform, added: now() });
  return wireSealed(await sealDeviceCard({ ...current(held), notebook: held.notebook, deviceId: device.id, card }));
}

const keyringFor = async (publicKey, held) => wireKeyring(await sealKeyring({ keyring: held, recipientPublic: publicKey }));

const entryFor = async (device, held, now) => ({
  id: device.id,
  card: await cardFor(device, held, now),
  keyring: await keyringFor(device.key.public, held),
});

/**
 * Proves the key, which opens the session: for a device that has an entry
 * and the keyring and signed in again. Returns { open, device, kid }.
 */
export async function prove({ call, device, held }) {
  return must(call, "POST", "/session/proof", { device: device.id, kid: held.current, proof: await proofOf(held) }, "prove the key");
}

/* ── Holders ────────────────────────────────────────────────────────────── */

/** What a holder's card is first called, by its kind. The service's is the spec's ("The service's holder"). */
const HOLDER_NAMES = { recovery: "Recovery code", passkey: "Passkey", service: "Spare key" };

/**
 * The service's key as `GET /account` names it, { sk, public }, with
 * `public` as bytes: what a service's holder's record is sealed to. Read
 * each time and never kept. Null where the deployment holds none.
 */
function serviceKeyOf(named) {
  if (!named || typeof named !== "object") return null;
  try {
    return { sk: named.sk, public: un(named.public) };
  } catch {
    return null;
  }
}

/**
 * A holder, made as the spec's "Holders" says: a key pair of its own, its
 * record sealed under the secret, its card, and the keyring sealed to it.
 * `want` is { kind: "recovery" }, { kind: "passkey", credential, prf } (the
 * passkey's id and PRF output, as bytes), or { kind: "service", serviceKey }
 * (the spare key: `serviceKey` as `GET /account` names it, and the record
 * sealed to it with HPKE, which is the one thing a device does with that
 * key). Returns { id, kind, wire, code }: `code` is a new recovery code's
 * 15 bytes, else null.
 */
async function makeHolder(held, want, { now, random }) {
  const id = newId();
  const key = await generateKeyPair();
  const kid = held.current;
  const mine = { notebook: held.notebook, kind: want.kind, id, d: key.d, public: key.public, anchor: { kid, key: keyOf(held, kid) } };
  let code = null;
  let credential;
  let sealed;
  let sk;
  if (want.kind === "service") {
    const serviceKey = serviceKeyOf(want.serviceKey);
    if (!serviceKey) throw new AccountStop("noSpareKey");
    sk = serviceKey.sk;
    try {
      sealed = wireKeyring(await sealServiceHolderRecord({ serviceKey, record: holderRecord({ ...mine, sk }) }));
    } catch (error) {
      if (!(error instanceof Refusal)) throw error;
      throw new AccountStop("serviceKey", error);
    }
  } else if (want.kind === "recovery") {
    code = random(15);
    sealed = wireSealed(await sealHolderRecord({ secretKey: await codeKey(code), record: holderRecord(mine) }));
  } else {
    credential = want.credential;
    sealed = wireSealed(await sealHolderRecord({ secretKey: await passkeyKey(want.prf), record: holderRecord({ ...mine, credential }) }));
  }
  const card = holderCard({ public: key.public, kind: want.kind, credential, name: want.name ?? HOLDER_NAMES[want.kind], added: now() });
  const wire = {
    id,
    kind: want.kind,
    ...(credential ? { credential: b64(credential) } : {}),
    ...(sk !== undefined ? { sk } : {}),
    record: sealed,
    card: wireSealed(await sealHolderCard({ notebookKey: keyOf(held, kid), kid, notebook: held.notebook, holderId: id, card })),
    keyring: await keyringFor(key.public, held),
  };
  return { id, kind: want.kind, wire, code };
}

/**
 * Sends a request that carries a new service's holder, and once more if the
 * service's key was replaced a moment ago: the refusal (`not_allowed`, rule
 * `service_key`) names the key that is current now, and the holder is made
 * again for it ("Replacing the service key"). `send(holder)` makes the
 * request; `make(serviceKey)` the holder. Returns [answer, holder].
 */
async function sendWithSpareKey(serviceKey, make, send) {
  const first = await make(serviceKey);
  try {
    return [await send(first), first];
  } catch (error) {
    const next = error instanceof AccountRefusal && error.is("not_allowed", "service_key") ? error.detail.serviceKey : null;
    if (!next) throw error;
    const second = await make(next);
    return [await send(second), second];
  }
}

const codeOf = (holders) => holders.find((holder) => holder.code)?.code ?? null;

/* ── Setting up the first device ────────────────────────────────────────── */

/**
 * Sets the notebook up (the spec's "Setting up the first device").
 *
 * BY DEFAULT, `spare` is the service's key as `GET /account` names it
 * (`serviceKey`): the notebook gets the service's holder and no other, so
 * no passkey holder and no recovery code (steps 1 to 3 of the default).
 *
 * WITH "END-TO-END ENCRYPTION" ON, `spare` is null: `passkey` is
 * { credential, prf } for "follows my account," a passkey that syncs and
 * gave a PRF output, or null; `recovery` is whether to make a recovery
 * code, which is required when there is no passkey. A deployment that
 * holds no service key sets up this way.
 *
 * `keep({ code, notebook, held })` is called before the request is sent,
 * with the new recovery code (or null) and the keyring it opens, so the
 * page can store both where a setup cut short finds them: an answer that
 * never arrived must not leave a notebook whose key and code no one holds.
 *
 * Returns { held, kid, lists, code, holders }: the keyring to link the
 * browser with, and the code to show now that the request is accepted.
 * An account that already has a notebook throws AccountRefusal
 * `already_set_up`: join it instead, and never show the code.
 */
export async function setUp({ call, device, spare = null, passkey = null, recovery = true, keep, now = isoNow, random = randomBytes }) {
  if (!spare && !passkey && !recovery) throw new AccountStop("holderNeeded");
  const held = firstKeyring(newId(), random(32));
  const send = async (holders) =>
    must(
      call,
      "POST",
      "/notebook",
      {
        notebook: held.notebook,
        proofHash: await proofHashOf(held),
        device: await entryFor(device, held, now),
        holders: holders.map((holder) => holder.wire),
      },
      "set up",
    );
  const done = (answer, holders, code) => ({ held, kid: answer.kid, lists: answer.lists, code, holders: holders.map(({ id, kind }) => ({ id, kind })) });
  if (spare) {
    await keep?.({ code: null, notebook: held.notebook, held });
    const [answer, holder] = await sendWithSpareKey(
      spare,
      (serviceKey) => makeHolder(held, { kind: "service", serviceKey }, { now, random }),
      (made) => send([made]),
    );
    return done(answer, [holder], null);
  }
  const holders = [];
  if (passkey) holders.push(await makeHolder(held, { kind: "passkey", ...passkey }, { now, random }));
  if (recovery) holders.push(await makeHolder(held, { kind: "recovery" }, { now, random }));
  const code = codeOf(holders);
  await keep?.({ code, notebook: held.notebook, held });
  return done(await send(holders), holders, code);
}

/* ── Adding a device: through a holder ──────────────────────────────────── */

/**
 * The notebook's holders as `GET /holders` answers them: for a recovery
 * code's or a passkey's, { id, kind, credential, record, keyring }; for the
 * service's, { id, kind: "service", sk, dead } and nothing sealed.
 */
export async function readHolders(call) {
  return (await must(call, "GET", "/holders")).holders ?? [];
}

/**
 * What a signed-in device that can't open the notebook may try, from the
 * holder list: { spare, passkeys, recovery }. `spare` is whether the
 * notebook has a service's holder that isn't dead (the default: the device
 * asks for the spare key first, and its reader is asked nothing);
 * `passkeys` is the credential ids (bytes) of the passkeys that hold the
 * key, to name in the prompt; `recovery` is whether there is a code to
 * enter. This is the service's word, which is all a device without the key
 * has: one that has the key reads the cards instead (`readLists`).
 */
export function waysToOpen(holders) {
  return {
    spare: holders.some((holder) => holder.kind === "service" && holder.dead !== true),
    passkeys: holders.filter((holder) => holder.kind === "passkey" && holder.credential).map((holder) => un(holder.credential)),
    recovery: holders.some((holder) => holder.kind === "recovery"),
  };
}

/** A session's token as `was` carries it: its own 43 characters, or nothing. */
const wasOf = (token) => (typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null);

/**
 * Asks the service for the keyring (the spec's "By the spare key," steps 2
 * and 3; `POST /keyring/service`), and checks what it hands over: it opens
 * with this device's key, names the account's `notebook`, and its current
 * key is the one the answer names; and, where this browser already holds a
 * keyring for the notebook (`held`, with `highest`, the highest key it has
 * accepted), the keyring's own three checks against that one.
 *
 * `was` is the token of the last session this device had that opened the
 * notebook, if it kept one ("A session new to the notebook"). Nothing is
 * joined yet. Returns { held, holder, kind: "service" }.
 *
 * The service answers only a session that signed in within ten minutes and
 * isn't open: AccountRefusal `not_allowed` with the rule `fresh_sign_in`
 * (sign in again, and ask once more), `already_open`, or `one_device` (this
 * session was answered for another device id); `gone`, what `holder`, where
 * the notebook has no service's holder or a dead one (offer the other
 * ways). A keyring that fails a check throws AccountStop "handOverBroken".
 */
export async function openWithSpareKey({ call, device, notebook, was = null, held = null, highest }) {
  const named = wasOf(was);
  const answer = await must(
    call,
    "POST",
    "/keyring/service",
    { device: device.id, public: b64(device.key.public), platform: device.platform, ...(named ? { was: named } : {}) },
    "ask for the spare key",
  );
  try {
    const sealed = answer.keyring ?? {};
    const keyring = await acceptHandOver({ deviceKey: device.key, notebook, answer: { kid: sealed.kid, enc: un(sealed.enc), ct: un(sealed.ct) }, held, highest });
    return { held: keyring, holder: answer.holder, kind: "service" };
  } catch (error) {
    if (!(error instanceof Refusal) && !(error instanceof TypeError)) throw error;
    throw new AccountStop("handOverBroken", error);
  }
}

/**
 * Joins by the spare key: asks for the keyring, checks it, and joins as a
 * device that came in through the service's holder (steps 2 to 4). If the
 * key changed between the hand-over and the join (`old_key`), it asks
 * again, and the service answers the same device again. Returns
 * { held, holder, kid, lists }; the session is open.
 */
export async function joinBySpareKey({ call, device, notebook, was = null, held = null, highest, now = isoNow }) {
  for (let tries = 0; ; tries++) {
    const opened = await openWithSpareKey({ call, device, notebook, was, held, highest });
    try {
      const joined = await join({ call, device, held: opened.held, holder: opened.holder, now });
      return { held: opened.held, holder: opened.holder, kid: joined.kid, lists: joined.lists };
    } catch (error) {
      if (tries < 2 && error instanceof AccountRefusal && error.is("old_key")) continue;
      throw error;
    }
  }
}

/**
 * This device's own sealed keyring, as the service holds it, opened and
 * checked as one handed over is: for a device whose join was accepted and
 * whose answer never arrived, so it has an entry and holds nothing. Under
 * the default the keyring is taken on the service's word either way; a
 * browser that already holds one for the notebook (`held`, `highest`)
 * checks this one against it, as `joinBySpareKey` does.
 * Returns the keyring, or null where the service holds none for the device.
 */
export async function ownKeyring({ call, device, notebook, held = null, highest }) {
  let sealed;
  try {
    sealed = (await must(call, "GET", `/keyring?device=${device.id}`)).keyring;
  } catch (error) {
    if (error instanceof AccountRefusal && error.is("not_found")) return null;
    throw error;
  }
  try {
    return await acceptHandOver({ deviceKey: device.key, notebook, answer: { kid: sealed?.kid, enc: un(sealed?.enc), ct: un(sealed?.ct) }, held, highest });
  } catch (error) {
    if (!(error instanceof Refusal) && !(error instanceof TypeError)) throw error;
    throw new AccountStop("handOverBroken", error);
  }
}

async function openThrough(stored, notebook, secretKey, credential) {
  try {
    const opened = await openHolder({
      secretKey,
      kind: stored.kind,
      id: stored.id,
      notebook,
      credential,
      sealed: sealedBytes(stored.record),
      keyring: keyringBytes(stored.keyring),
    });
    return { held: opened.keyring, holder: stored.id, kind: stored.kind };
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    // The first check is the secret itself; a later one is the holder.
    throw new AccountStop(error.check === 1 ? "wrongCode" : "holderBroken", error);
  }
}

/**
 * Opens the notebook with the recovery code (15 bytes, as readRecoveryCode
 * gives them). Nothing is sent that changes anything. Returns { held,
 * holder, kind }, or throws AccountStop "wrongCode" ("That code doesn't
 * open this notebook") or "noRecovery".
 */
export async function openWithRecoveryCode({ call, notebook, code, holders }) {
  const stored = (holders ?? (await readHolders(call))).find((holder) => holder.kind === "recovery");
  if (!stored) throw new AccountStop("noRecovery");
  return openThrough(stored, notebook, await codeKey(code), undefined);
}

/**
 * Opens the notebook with a passkey that just answered: `credential` its
 * id, `prf` its PRF output. Returns { held, holder, kind }, or null when
 * this passkey can't open the notebook here: it holds nothing, it gave no
 * output, or its output doesn't open its holder. A passkey that fails is
 * never an error that loses anything: the page offers approval and the
 * recovery code.
 */
export async function openWithPasskey({ call, notebook, credential, prf, holders }) {
  if (!prf) return null;
  const id = b64(credential);
  const stored = (holders ?? (await readHolders(call))).find((holder) => holder.kind === "passkey" && holder.credential === id);
  if (!stored) return null;
  try {
    return await openThrough(stored, notebook, await passkeyKey(prf), credential);
  } catch (error) {
    if (error instanceof AccountStop) return null;
    throw error;
  }
}

/**
 * Joins: the device writes its card, seals the keyring to its own key, and
 * sends both with the key proof (`POST /devices`). `holder` is the id it
 * came in through. Returns { kid, lists }; the session is open.
 */
export async function join({ call, device, held, holder, now = isoNow }) {
  return must(
    call,
    "POST",
    "/devices",
    { kid: held.current, proof: await proofOf(held), holder, device: await entryFor(device, held, now) },
    "join",
  );
}

/* ── Adding a device: by approval ───────────────────────────────────────── */

/**
 * The new device asks to join (the spec's "By approval," step 3). `code` is
 * the approval code's 10 bytes: the one this device made and is showing, or
 * the one the reader typed from the other device's screen.
 * Returns { id, macKey, expires } for `acceptApproval`.
 */
export async function askToJoin({ call, device, code }) {
  const { id, macKey } = await approvalKeys(code);
  const fields = { id, deviceId: device.id, platform: device.platform, model: device.name, public: device.key.public, sign: device.sign.public };
  const mac = await approvalRequestMac({ macKey, ...fields });
  const answer = await must(
    call,
    "POST",
    "/approvals",
    { id, device: device.id, platform: device.platform, model: device.name, public: b64(device.key.public), sign: b64(device.sign.public), mac: b64(mac) },
    "ask to join",
  );
  return { id, macKey, expires: answer.expires };
}

async function readApproval(call, id, { withTime = false } = {}) {
  try {
    const answered = await must(call, "GET", `/approvals/${id}`);
    return withTime ? { approval: answered.approval, time: answered.time ?? null } : answered.approval;
  } catch (error) {
    if (error instanceof AccountRefusal && error.is("gone")) throw new AccountStop("approvalGone", error);
    throw error;
  }
}

/**
 * The device that has the key finds the request a code names and checks its
 * MAC (step 4). Returns { id, macKey, request, expires, granted, asked }:
 * `request.model` and `request.platform` are what the reader is asked about
 * ("Add [model] to your notebook?"), and `asked` is when and how the request
 * was made, as the service says it: { created, through, time }, `time` being
 * the service's clock at the answer, so the page can say "1 minute ago"
 * whatever this device's clock says (Audit 9, SEC9-1). The three are plain
 * and unchecked: the MAC covers none of them. Nothing is granted yet.
 */
export async function findRequest({ call, code }) {
  const { id, macKey } = await approvalKeys(code);
  const { approval, time } = await readApproval(call, id, { withTime: true });
  let request;
  try {
    request = {
      deviceId: approval.device,
      platform: approval.platform,
      model: approval.model,
      public: un(approval.public),
      sign: un(approval.sign),
      mac: un(approval.mac),
    };
    await checkApprovalRequest({ macKey, id, request });
  } catch (error) {
    throw new AccountStop("approvalForged", error);
  }
  const asked = { created: typeof approval.created === "string" ? approval.created : null, through: typeof approval.through === "string" ? approval.through : null, time: typeof time === "string" ? time : null };
  return { id, macKey, request, expires: approval.expires, granted: approval.grant !== null, asked };
}

/**
 * The reader said yes (step 5): the keyring sealed to the new device's key,
 * its card, and the grant's MAC. `found` is findRequest's result.
 */
export async function grant({ call, held, found, now = isoNow }) {
  const made = await makeGrant({ macKey: found.macKey, id: found.id, request: found.request, keyring: held, added: now() });
  return must(
    call,
    "POST",
    `/approvals/${found.id}/grant`,
    { kid: made.kid, card: wireSealed(made.card), keyring: wireKeyring(made), mac: b64(made.mac) },
    "grant",
  );
}

/**
 * The new device looks for its grant (step 6). Returns null while there is
 * none yet, so the page asks again. With one, it runs the grant's checks,
 * accepts, and returns { held, kid, lists }: the session is open.
 * Throws AccountStop "approvalGone" once the ten minutes are up, and
 * "approvalForged" for a grant that fails a check.
 */
export async function acceptApproval({ call, device, asked }) {
  const approval = await readApproval(call, asked.id);
  const given = approval.grant;
  if (!given) return null;
  let accepted;
  try {
    accepted = await acceptGrant({
      macKey: asked.macKey,
      id: asked.id,
      grant: { kid: given.kid, ...keyringBytes(given.keyring), card: sealedBytes(given.card), mac: un(given.mac) },
      device: { id: device.id, key: device.key, sign: device.sign.public },
    });
  } catch (error) {
    throw new AccountStop("approvalForged", error);
  }
  const held = accepted.keyring;
  const answer = await must(call, "POST", `/approvals/${asked.id}/accept`, { kid: given.kid, proof: await proofOf(held) }, "accept");
  return { held, kid: answer.kid, lists: answer.lists };
}

/* ── Who can open the notebook ──────────────────────────────────────────── */

/**
 * Both lists, each card opened under the keyring, and the record of
 * hand-overs (`GET /devices`). Returns
 *   { kid, lists, devices, holders, handed, raw,
 *     spareKey, endToEnd, replaceSpareKey, unknownKinds }
 * A device is { id, opens, name, platform, added, how, by, seen, public };
 * a holder { id, opens, kind, credential, name, added, by, public, dead }.
 * An entry whose card doesn't open has `opens: false` and no name: the page
 * shows it as unknown, and a change of key removes it. `raw` is the answer
 * itself, which a change of key works from.
 *
 * A card opens only under the current key, never an older one this device
 * still holds (the spec: "a card that opens under the current key"). Every
 * change of key seals each kept card again, so a card under an older key is
 * an entry the service kept, or put back, after a change removed it; believed,
 * it would be shown as open and sealed the next keyring.
 *
 * THE HOLDERS ARE READ AS THE REFERENCE READS THEM (`readHolderList`; the
 * spec's "How a device reads the holder list"). A holder's `kind` and
 * `credential` are its card's own: what the service lists beside the card
 * decides nothing once the device has the key, and `dead` is believed only
 * of a holder whose card opens as the service's. From the cards alone:
 *   spareKey         the id of the service's holder, or null
 *   endToEnd         true when there is none: "End-to-end encryption" is on
 *   replaceSpareKey  true when the notebook's spare key is dead, and a new
 *                    one is to be made in its place (`replaceSpareKey`)
 *   unknownKinds     true when a card opens with a kind this version
 *                    doesn't know: the holder is kept, and this version
 *                    turns nothing on that promises only the reader's own
 *                    devices and secrets open the notebook
 *
 * `handed` is the record of hand-overs, oldest first, as the service keeps
 * it: [{ device, when, through, platform }], each a time the service
 * handed the keyring to a session that had signed in. No session can
 * remove one. It is the service's word, like `how` and `by`.
 */
export async function readLists({ call, held }) {
  const raw = await must(call, "GET", "/devices");
  if (raw.kid > held.current) throw new AccountStop("behind");
  const notebook = held.notebook;
  const devices = [];
  for (const entry of raw.devices ?? []) {
    const base = { id: entry.id, added: entry.added, how: entry.how, by: entry.by ?? null, seen: entry.seen ?? null };
    try {
      const key = cardKey(held, entry);
      const opened = await openDeviceCard({ notebookKey: key, kid: held.current, notebook, deviceId: entry.id, ...sealedBytes(entry.card) });
      devices.push({ ...base, opens: true, name: opened.card.name, platform: opened.card.platform, public: opened.public, card: opened.card });
    } catch (error) {
      if (!(error instanceof Refusal)) throw error;
      devices.push({ ...base, opens: false });
    }
  }
  const entries = Array.isArray(raw.holders) ? raw.holders : [];
  const read = await readHolderList({ keyring: held, holders: entries.map((entry) => ({ id: entry?.id, dead: entry?.dead, card: cardBytes(entry?.card) })) });
  const holders = entries.map((entry, at) => {
    const base = { id: entry.id, added: entry.added, by: entry.by ?? null };
    const got = read.holders[at];
    // An entry that doesn't open keeps the service's word for what it is, which nothing acts on.
    if (!got.opens) return { ...base, kind: entry.kind, credential: entry.credential ?? null, opens: false, dead: false };
    const text = (value) => (typeof value === "string" ? value : null);
    // The card, not the service, says what a holder is, and which passkey it is for.
    return { ...base, kind: got.kind, credential: text(got.card.credential), opens: true, name: text(got.card.name), public: got.public, dead: got.kind === "service" && got.dead };
  });
  const handed = (Array.isArray(raw.handed) ? raw.handed : [])
    .filter((line) => line && typeof line.device === "string" && typeof line.when === "string")
    .map((line) => ({ device: line.device, when: line.when, through: typeof line.through === "string" ? line.through : null, platform: typeof line.platform === "string" ? line.platform : null }));
  return {
    kid: raw.kid,
    lists: raw.lists,
    devices,
    holders,
    handed,
    raw,
    spareKey: read.spareKey,
    endToEnd: read.endToEnd,
    replaceSpareKey: read.replaceSpareKey,
    unknownKinds: read.unknownKinds,
  };
}

/** A sealed card's bytes for the reference, or null for one that isn't a card: an entry with none is unknown. */
function cardBytes(card) {
  try {
    return { kid: card.kid, nonce: un(card.nonce), ct: un(card.ct) };
  } catch {
    return null;
  }
}

/** The key an entry's card must open under: the current one, or a Refusal. */
function cardKey(held, entry) {
  if (entry.card?.kid !== held.current) throw new Refusal("card", "not under the current key");
  const key = keyOf(held, held.current);
  if (!key) throw new Refusal("missingKey");
  return key;
}

/**
 * Where the key lives, read from the holder cards that open and never from
 * the service's word: "account" when a passkey holds it ("follows my
 * account"), else "device" ("this device only"). It is the reader's choice
 * inside "End-to-end encryption": at the default (`lists.endToEnd` false)
 * the spare key opens the notebook whatever this says.
 */
export const whereKeyLives = (lists) => (lists.holders.some((holder) => holder.opens && holder.kind === "passkey") ? "account" : "device");

/** True when the notebook has a recovery code. */
export const hasRecoveryCode = (lists) => lists.holders.some((holder) => holder.opens && holder.kind === "recovery");

/**
 * What a browser remembers of the setting beside the ids it has told its
 * reader of: which of the two it last saw. A notebook that had the spare
 * key and no longer does had "End-to-end encryption" turned on.
 */
const SAW_SPARE = "setting:spare";
const SAW_END_TO_END = "setting:end-to-end";

/** A hand-over as `seen` keeps it: the device it was for, and when. A hand-over has no id of its own. */
const handedId = (line) => `handed:${line.device}:${line.when}`;

/**
 * What to announce: what `lists` holds that this device has not told its
 * reader about. `seen` is what it has (an array or a Set, as `seenIn` gave
 * it); `own` is this device's id, which is never news to itself. Each is
 * one of:
 *
 *   { what: "device", id, name, how, by, byName, added, through }
 *       A device that joined. `by` is the device that granted an approval,
 *       and `byName` its name where its card opens. For one that was handed
 *       the spare key (`how` "service") `through` is how its reader signed
 *       in, from the record of hand-overs, or undefined where the record no
 *       longer has the line: one notice for the hand-over and the join.
 *   { what: "handed", id, device, name, platform, through, added }
 *       A hand-over with no new device to tell of beside it: its device
 *       never joined or has left (`name` null), or was told of before
 *       (an id that left the list and was handed the key again).
 *   { what: "holder", id, kind, name, by, byName, added }
 *       A new way to open the notebook. Kind "service" is "End-to-end
 *       encryption" turned off.
 *   { what: "setting", id, on: true, by, byName, added }
 *       "End-to-end encryption" turned on: the notebook had the spare key
 *       when this device last told its reader, and has none now. `by` and
 *       `added` are the new recovery code's, which every turning-on makes;
 *       null where there is none to read them from.
 *
 * A device announces only the hand-overs later than its own joining, and
 * never its own (the spec's "The record of hand-overs"). The spare key made
 * in a dead one's place is not news: the setting didn't change.
 */
export function news({ lists, seen, own }) {
  const known = seen instanceof Set ? seen : new Set(seen ?? []);
  const nameOf = (id) => lists.devices.find((device) => device.id === id && device.opens)?.name ?? null;
  const handed = lists.handed ?? [];
  const joined = lists.devices.find((device) => device.id === own)?.added ?? null;
  const out = [];
  const told = new Set();
  for (const device of lists.devices) {
    if (device.id === own || known.has(device.id)) continue;
    told.add(device.id);
    const line = device.how === "service" ? handed.findLast((entry) => entry.device === device.id) : null;
    out.push({
      what: "device",
      id: device.id,
      name: device.opens ? device.name : null,
      how: device.how,
      by: device.how === "approval" ? device.by : null,
      byName: device.how === "approval" ? nameOf(device.by) : null,
      added: device.added,
      ...(line ? { through: line.through } : {}),
    });
  }
  for (const line of handed) {
    if (line.device === own || known.has(handedId(line))) continue;
    // Earlier than this device's own entry: listed with the devices, never announced.
    if (joined === null || !(Date.parse(line.when) > Date.parse(joined))) continue;
    const device = lists.devices.find((entry) => entry.id === line.device) ?? null;
    // On the list, by the spare key, and told of just above: that is the one notice. A device told
    // of on an earlier day is not: a hand-over it hasn't told of is news, whatever id it was for.
    if (device?.how === "service" && told.has(device.id)) continue;
    out.push({ what: "handed", id: handedId(line), device: line.device, name: device?.opens ? device.name : null, platform: line.platform, through: line.through, added: line.when });
  }
  // "End-to-end encryption" turned on: the spare key this device last saw is gone.
  const turnedOn = known.has(SAW_SPARE) && lists.endToEnd === true;
  const code = turnedOn ? lists.holders.filter((holder) => holder.opens && holder.kind === "recovery" && !known.has(holder.id)).at(-1) ?? null : null;
  if (turnedOn && code?.by !== own) out.push({ what: "setting", id: SAW_END_TO_END, on: true, by: code?.by ?? null, byName: code ? nameOf(code.by) : null, added: code?.added ?? null });
  for (const holder of lists.holders) {
    if (known.has(holder.id) || holder.by === own) continue;
    // Made in the step that turned the option on: that step is one notice, given above.
    if (code && holder.by === code.by && holder.added === code.added) continue;
    // A spare key in a dead one's place changes nothing a reader was told.
    if (holder.opens && holder.kind === "service" && known.has(SAW_SPARE)) continue;
    out.push({ what: "holder", id: holder.id, kind: holder.kind, name: holder.opens ? holder.name : null, by: holder.by, byName: nameOf(holder.by), added: holder.added });
  }
  return out;
}

/**
 * What `news` is next given as `seen`: every id in the lists, each
 * hand-over on the record, and which setting the notebook is at.
 */
export const seenIn = (lists) => [
  ...lists.devices.map((device) => device.id),
  ...lists.holders.map((holder) => holder.id),
  ...(lists.handed ?? []).map(handedId),
  lists.endToEnd === false ? SAW_SPARE : SAW_END_TO_END,
];

/**
 * `seen` after this device's own change of "End-to-end encryption": the
 * setting it now knows, and the holders it made (`ids`). A device never
 * announces its own change to itself, and one that still remembered the
 * old setting would take the next change, made elsewhere, for no change.
 */
export const settingSeen = (seen, { on, ids = [] }) => [
  ...new Set([...(Array.isArray(seen) ? seen : []).filter((token) => token !== SAW_SPARE && token !== SAW_END_TO_END), ...ids, on ? SAW_END_TO_END : SAW_SPARE]),
];

/**
 * The record of hand-overs as the home lists it under the devices, newest
 * first: [{ device, name, platform, through, when }], `name` the device's
 * where it is still on the list and its card opens. Every line is shown,
 * the ones `news` announced and the ones it didn't (those earlier than
 * this device's own joining, and this device's own).
 */
export function handOvers(lists) {
  const nameOf = (id) => lists.devices.find((device) => device.id === id && device.opens)?.name ?? null;
  return (lists.handed ?? []).map((line) => ({ ...line, name: nameOf(line.device) })).reverse();
}

/* ── Changing one's own entry ───────────────────────────────────────────── */

/**
 * Renames this device: its card written again with the new name, every
 * other field kept (`PUT /devices/<id>`). `lists` is readLists' result.
 * Returns { lists }, the new version.
 */
export async function renameDevice({ call, device, held, lists, name }) {
  const mine = lists.devices.find((entry) => entry.id === device.id);
  if (!mine?.opens) throw new AccountStop("ownCard");
  const card = { ...mine.card, name };
  const sealed = await sealDeviceCard({ ...current(held), notebook: held.notebook, deviceId: device.id, card });
  return must(call, "PUT", `/devices/${device.id}`, { lists: lists.lists, kid: held.current, card: wireSealed(sealed) }, "rename");
}

/**
 * Adds a holder without changing the key (`POST /holders`): a first
 * recovery code, or a passkey for "follows my account." `want` is as for
 * setUp's holders; `keep` is given a new code before the request.
 * Returns { lists, code, holder }.
 */
export async function addHolder({ call, held, lists, want, keep, now = isoNow, random = randomBytes }) {
  const holder = await makeHolder(held, want, { now, random });
  if (holder.code) await keep?.({ code: holder.code, notebook: held.notebook });
  const answer = await must(call, "POST", "/holders", { lists: lists.lists, kid: held.current, holder: holder.wire }, "add a holder");
  return { lists: answer.lists, code: holder.code, holder: { id: holder.id, kind: holder.kind } };
}

/**
 * Adds a service's holder, sealed to the service's key as `GET /account`
 * names it (`serviceKey`), and once more for the key a `service_key`
 * refusal names. Returns { lists, holder }.
 */
async function addSpareKey({ call, held, lists, serviceKey, now = isoNow, random = randomBytes }) {
  if (!serviceKey) throw new AccountStop("noSpareKey");
  const [answer, holder] = await sendWithSpareKey(
    serviceKey,
    (named) => makeHolder(held, { kind: "service", serviceKey: named }, { now, random }),
    (made) => must(call, "POST", "/holders", { lists: lists.lists, kid: held.current, holder: made.wire }, "add the spare key"),
  );
  return { lists: answer.lists, holder: { id: holder.id, kind: holder.kind } };
}

/**
 * Turns "End-to-end encryption" off (the spec's "Turning it off"): the
 * device makes a service's holder and adds it. The key doesn't change, and
 * nothing is removed: a recovery code still opens the notebook, and so does
 * a passkey that carries the key. `serviceKey` is `GET /account`'s. A
 * notebook that already has a spare key is refused by the service
 * (`exists`, what `service`). Returns { lists, holder }.
 */
export const turnOffEndToEnd = (options) => addSpareKey(options);

/**
 * Makes a new spare key in a dead one's place ("Two rules for a dead
 * holder"): only when the dead one's card opens as the service's
 * (`lists.replaceSpareKey`), and only where the service names a key to seal
 * to. The service takes the dead one out in the same step, and the key
 * doesn't change. Returns { lists, holder }, or null when there is nothing
 * to replace or no key to seal to.
 */
export async function replaceSpareKey({ lists, serviceKey, ...rest }) {
  if (!lists.replaceSpareKey || !serviceKey) return null;
  return addSpareKey({ ...rest, lists, serviceKey });
}

/**
 * A device's next chance to replace a dead spare key, taken wherever it
 * reads the lists: the service's key is read (`GET /account`) and, where
 * the deployment names one, the new holder is made. Returns the lists read
 * again, or null when nothing was replaced. A refusal is nothing to say
 * (another device got there first, or the lists moved): the next read tries
 * again.
 */
export async function mendSpareKey({ call, held, lists, now = isoNow, random = randomBytes }) {
  if (!lists.replaceSpareKey) return null;
  try {
    const account = await must(call, "GET", "/account");
    if (!(await replaceSpareKey({ call, held, lists, serviceKey: account.serviceKey, now, random }))) return null;
  } catch (error) {
    if (error instanceof AccountRefusal || error instanceof AccountStop) return null;
    throw error;
  }
  return readLists({ call, held });
}

/* ── Changing the key ───────────────────────────────────────────────────── */

/**
 * Changes the notebook's key (the spec's "Removing a device, and changing
 * the key," steps 1 to 4). `lists` is readLists' result, which the reader
 * has just been shown; `removeDevices` and `removeHolders` are ids;
 * `add` is holders to make under the new key, as for setUp.
 *
 * Every entry whose card doesn't open is removed with them. This device is
 * always kept, and the change is refused here if it would leave no holder.
 *
 * Returns { held, kid, lists, code, removed }: the NEXT keyring, which the
 * caller hands to the connector (`adopt`), so that every record still
 * under an older key is sealed again. `removed` is what went, unknown
 * entries included. If the lists moved meanwhile the service answers
 * `lists_changed` (or `old_key`, `not_open`): read them and start again.
 */
export async function changeKey({ call, device, held, lists, removeDevices = [], removeHolders = [], add = [], keep, now = isoNow, random = randomBytes }) {
  const goneDevices = new Set(removeDevices);
  const goneHolders = new Set(removeHolders);
  for (const entry of lists.devices) if (!entry.opens) goneDevices.add(entry.id);
  for (const entry of lists.holders) if (!entry.opens) goneHolders.add(entry.id);
  if (goneDevices.has(device.id)) throw new AccountStop("ownCard");

  const keptHolders = lists.holders.filter((entry) => !goneHolders.has(entry.id));
  if (keptHolders.length + add.length === 0) throw new AccountStop("holderNeeded");

  const from = current(held);
  const next = nextKeyring(held, random(32));
  const to = current(next);
  const notebook = next.notebook;
  const rawDevice = new Map((lists.raw.devices ?? []).map((entry) => [entry.id, entry]));
  const rawHolder = new Map((lists.raw.holders ?? []).map((entry) => [entry.id, entry]));

  const body = {
    kid: from.kid,
    lists: lists.lists,
    proofHash: await proofHashOf(next),
    devices: [],
    holders: [],
    newHolders: [],
    removeDevices: [...goneDevices],
    removeHolders: [...goneHolders],
  };
  for (const entry of lists.devices) {
    if (goneDevices.has(entry.id)) continue;
    const sealed = sealedBytes(rawDevice.get(entry.id).card);
    body.devices.push({
      id: entry.id,
      card: wireSealed(await resealDeviceCard({ from, to, notebook, deviceId: entry.id, ...sealed })),
      // Sealed to the key in the card this device just opened, never to one the service names.
      keyring: await keyringFor(entry.public, next),
    });
  }
  for (const entry of keptHolders) {
    const sealed = sealedBytes(rawHolder.get(entry.id).card);
    body.holders.push({
      id: entry.id,
      card: wireSealed(await resealHolderCard({ from, to, notebook, holderId: entry.id, ...sealed })),
      keyring: await keyringFor(entry.public, next),
    });
  }
  const made = [];
  for (const want of add) made.push(await makeHolder(next, want, { now, random }));
  body.newHolders = made.map((holder) => holder.wire);
  const code = codeOf(made);
  if (code) await keep?.({ code, notebook });

  const answer = await must(call, "POST", "/notebook/key", body, "change the key");
  return {
    held: next,
    kid: answer.kid,
    lists: answer.lists,
    code,
    removed: { devices: [...goneDevices], holders: [...goneHolders] },
    added: made.map(({ id, kind }) => ({ id, kind })),
  };
}

/** Removes devices: a change of key that leaves them out. */
export const removeDevices = ({ ids, ...rest }) => changeKey({ ...rest, removeDevices: ids });

/**
 * A holder of a kind this version doesn't know is kept, and this version
 * then promises nothing that rests on knowing every holder: it doesn't turn
 * "End-to-end encryption" on, and doesn't switch to "this device only"
 * (the spec's "How a device reads the holder list," 5).
 */
function needKnownKinds(lists) {
  if (lists.unknownKinds) throw new AccountStop("unknownKind");
}

/**
 * Turns "End-to-end encryption" on (the spec's "Turning the option on"):
 * one change of key in which the service's holder is removed, a new
 * recovery code is made, always, and any older recovery holder goes.
 * `where` is the reader's choice inside the option:
 *   "account"  the notebook ends with a passkey holder: one it already
 *              had, kept, or one made now from `passkey` ({ credential,
 *              prf }). With neither, the notebook is "this device only,"
 *              which the caller has said.
 *   "device"   every passkey holder is removed in the same request.
 * Returns changeKey's result; `code` is the new recovery code.
 */
export function turnOnEndToEnd({ lists, where = "device", passkey = null, ...rest }) {
  needKnownKinds(lists);
  const of = (kind) => lists.holders.filter((holder) => holder.opens && holder.kind === kind).map((holder) => holder.id);
  const carried = of("passkey");
  const add = [{ kind: "recovery" }];
  if (where === "account" && !carried.length && passkey) add.push({ kind: "passkey", ...passkey });
  return changeKey({ ...rest, lists, removeHolders: [...of("service"), ...of("recovery"), ...(where === "account" ? [] : carried)], add });
}

/**
 * "Make a new recovery code" (the spec's "A new recovery code"): a new
 * holder and code AND a new key, the old recovery holder removed in the
 * same request. Returns changeKey's result; `code` is the new one.
 */
export function newRecoveryCode({ lists, ...rest }) {
  const old = lists.holders.filter((holder) => holder.opens && holder.kind === "recovery").map((holder) => holder.id);
  return changeKey({ ...rest, lists, removeHolders: old, add: [{ kind: "recovery" }] });
}

/**
 * "Switch to this device only": a change of key that keeps no passkey
 * holder, and makes a recovery code in the same step if the reader has
 * none, since one is required now. The passkeys still sign the reader in.
 * Under the default (a passkey left carrying the key from a time the option
 * was on) no code is made: the spare key opens the notebook.
 */
export function switchToDeviceOnly({ lists, ...rest }) {
  needKnownKinds(lists);
  const passkeys = lists.holders.filter((holder) => holder.opens && holder.kind === "passkey").map((holder) => holder.id);
  return changeKey({ ...rest, lists, removeHolders: passkeys, add: lists.endToEnd === false || hasRecoveryCode(lists) ? [] : [{ kind: "recovery" }] });
}

/**
 * Stops one passkey opening the notebook: the same change of key with that
 * holder removed. If it was the last passkey holder the notebook is "this
 * device only" from then on, so a recovery code is made if there is none.
 */
export function removePasskeyHolder({ lists, holder, ...rest }) {
  const left = lists.holders.filter((entry) => entry.opens && entry.id !== holder);
  return changeKey({ ...rest, lists, removeHolders: [holder], add: left.length ? [] : [{ kind: "recovery" }] });
}

/* ── Signing out ────────────────────────────────────────────────────────── */

/**
 * Signs this device out on the service: its entry, its sealed keyring, and
 * every session attached to it are removed, and the key doesn't change
 * (`DELETE /devices/<id>`). It needs no open session. A session the service
 * no longer knows is as good as signed out, and returns { lists: null }.
 *
 * A session attached to no device is ended instead (`DELETE /session`), and
 * also returns { lists: null }: a device removed from the notebook, or one
 * whose notebook was replaced, that the reader signed in to again holds such
 * a session, and the service refuses it `DELETE /devices/<id>` with
 * `not_allowed` `own_device` (Audit 9, COH9-1; BVJ, 2026-11-26). Pass
 * `attached: false` where that is already known, and the doomed request is
 * not sent. The caller then unlinks the browser; the notebook in it stays.
 */
export async function signOutDevice({ call, device, attached = true }) {
  const endOnly = async () => {
    try {
      await must(call, "DELETE", "/session", undefined, "sign out");
    } catch (error) {
      if (!(error instanceof AccountRefusal && error.is("sign_in"))) throw error;
    }
    return { lists: null };
  };
  if (!attached || !device) return endOnly();
  try {
    return await must(call, "DELETE", `/devices/${device.id}`, undefined, "sign out");
  } catch (error) {
    if (error instanceof AccountRefusal && error.is("sign_in")) return { lists: null };
    if (error instanceof AccountRefusal && error.is("not_allowed", "own_device")) return endOnly();
    throw error;
  }
}

/* ── A recovery code the reader has just been shown ─────────────────────── */

/**
 * Two of the code's six groups to ask back, in order, chosen at random:
 * [first, second], each 1 to 6. `random(n)` gives n random bytes.
 */
export function groupsToAsk(random = randomBytes) {
  const pick = (among) => among[random(1)[0] % among.length];
  const all = [1, 2, 3, 4, 5, 6];
  const first = pick(all);
  const second = pick(all.filter((group) => group !== first));
  return first < second ? [first, second] : [second, first];
}
