// The test vectors' second walkthrough, the notebook at the default (the spare
// key), run against the service as real devices.
//
// test/fixtures/notebook-crypto-vectors.json's `walkthrough.spareKey` follows
// one notebook from a first device that sets up asking its reader nothing, to
// a second that signs in and is handed the key, a device removed, and
// “End-to-end encryption” turned on and off again. This file plays those
// steps against the service: each device sends the sealed values the vectors
// give, and opens what the service answers with the reference the website
// ships (src/lib/desk-crypto.mjs).
//
// It runs two ways, from the same steps, as test/walkthrough.js does: in
// workerd under vitest (test/walkthrough.test.js), and over HTTP against a
// running service (scripts/walkthrough.mjs), which is how a deploy is
// verified. Two things differ between them, and the steps handle both:
//
// THE SERVICE KEY. A service's holder's record is sealed to the service's own
// key, and the vectors' is a test key. Where the service names that key (the
// test suite), the vectors' sealed record is sent as it is. Where it names
// its own (a deployment), the device seals the same record to that key with
// the reference; every other value is still the vectors'.
//
// TIME. The vectors' second device turns the option on, and a session can't
// do that for its first seven days. So the walkthrough first shows the
// service REFUSING it, which is the rule a deployment most needs to be seen
// holding. Then, where it is handed a way to let time pass (`pass`, which
// only the test suite has), it goes on through the vectors' last steps. Over
// HTTP it stops there.
//
// Either way it ends the same: the first device, which the newcomer removed,
// signs in again, is handed the key, is NOT new (the service remembered it),
// and deletes the account at once. So a run leaves nothing behind.

export function spareKeySteps({ call, ref, vectors, secret, account, pass = null }) {
  const [s1, s2, s3, s4, s5, s6] = vectors.walkthrough.spareKey.steps;
  const { E, F } = vectors.walkthrough.spareKey.devices;
  const notebook = s1.given.notebook;
  const bytes = ref.fromHex;
  const wire = (hex) => ref.toBase64url(bytes(hex));
  const unwire = ref.fromBase64url;
  const state = { tokens: {}, held: {}, kid: 0, spare: s1.given.holder.id };
  const out = [];
  const step = (name, run) => out.push({ name, run });

  const fail = (what, res) => {
    throw new Error(`${what}: ${res.status} ${JSON.stringify(res.body)}`);
  };
  const ok = (res, what) => (res.status === 200 ? res.body : fail(what, res));
  const refused = (res, status, error, what) => {
    if (res.status !== status || res.body?.error !== error) fail(`${what} (expected ${status} ${error})`, res);
    return res.body;
  };
  const refusedRule = (res, rule, what) => {
    const body = refused(res, 422, "not_allowed", what);
    if (body.rule !== rule) fail(`${what} (expected the rule ${rule})`, res);
    return body;
  };
  const same = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want)) {
      throw new Error(`${what}: got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
    }
  };
  const signIn = async (who) => {
    state.tokens[who] = ok(await call("POST", "/preview/session", { body: { secret, account } }), `${who} signs in`).token;
    return state.tokens[who];
  };
  const as = (who) => ({ token: state.tokens[who] });
  const card = (sealed) => ({ nonce: wire(sealed.nonce), ct: wire(sealed.ciphertext) });
  const keyring = (sealed) => ({ enc: wire(sealed.enc), ct: wire(sealed.ciphertext) });
  const sealedBytes = (onWire) => ({ nonce: unwire(onWire.nonce), ct: unwire(onWire.ct) });
  const keyringBytes = (onWire) => ({ enc: unwire(onWire.enc), ct: unwire(onWire.ct) });
  const deviceKey = (given) => ({ d: bytes(given.key.d), public: bytes(given.key.public) });
  const rowToPut = (row, rev) => ({ ...row, nonce: wire(row.nonce), ct: wire(row.ct), rev });
  const sessionOf = async (who) => ok(await call("GET", "/account", as(who)), `${who} reads the account`).session;

  /** A device reads every row and opens each with its keyring. */
  async function pullAndOpen(who) {
    const pulled = ok(await call("GET", "/rows?since=0", as(who)), `${who} pulls`);
    const records = [];
    for (const row of pulled.rows) records.push((await ref.openRow({ row, keyring: state.held[who] })).record);
    return { rows: pulled.rows, records };
  }

  /** The device that changed the key seals every row again and pushes each against its revision. */
  async function reseal(who, newRows, kid) {
    const old = ok(await call("GET", "/rows?old=1&since=0", as(who)), `${who} lists rows under an older key`);
    same(old.rows.length, newRows.length, "rows still under the older key");
    const revOf = new Map(old.rows.map((row) => [row.id, row.rev]));
    const pushed = ok(
      await call("POST", "/rows", { ...as(who), body: { put: newRows.map((row) => rowToPut(row, revOf.get(row.id))) } }),
      `${who} pushes the resealed rows`,
    );
    if (pushed.put.some((item) => !item.rev)) throw new Error(`a resealed row was not stored: ${JSON.stringify(pushed.put)}`);
    same((await pullAndOpen(who)).rows.map((row) => row.kid), newRows.map(() => kid), "every row's kid");
  }

  /**
   * A service's holder's record as a request carries it, for the service key
   * this service names. The vectors' own sealed bytes where that is the
   * vectors' test key; else the same record, with the service's `sk`, sealed
   * to the service's key by the reference.
   */
  async function recordFor({ given, expected }, anchor) {
    const named = state.serviceKey;
    const theirs = given.serviceKey;
    if (named.sk === theirs.sk && named.public === wire(theirs.public)) return keyring(expected.holderRecord);
    const record = ref.holderRecord({
      notebook,
      kind: "service",
      id: given.holder.id,
      sk: named.sk,
      d: bytes(given.holder.key.d),
      public: bytes(given.holder.key.public),
      anchor,
    });
    const sealed = await ref.sealServiceHolderRecord({ serviceKey: { sk: named.sk, public: unwire(named.public) }, record });
    return { enc: ref.toBase64url(sealed.enc), ct: ref.toBase64url(sealed.ct) };
  }

  /** The change of key that turns “End-to-end encryption” on, as the vectors' fifth step sends it. */
  const turnOn = (lists) => ({
    kid: 2,
    lists,
    proofHash: wire(s5.expected.keyProofHash),
    devices: [{ id: F, card: card(s5.expected.cardF), keyring: keyring(s5.expected.keyringForF) }],
    holders: [],
    newHolders: [recoveryHolder()],
    removeDevices: [],
    removeHolders: [s5.given.removedHolder],
  });
  const recoveryHolder = () => ({
    id: s5.given.holder.id,
    kind: "recovery",
    record: card(s5.expected.holderRecord),
    card: card(s5.expected.holderCard),
    keyring: keyring(s5.expected.keyringForHolder),
  });

  step("Spare key 1. The first device (E) sets up under the default, and the service checks its holder before it stores anything", async () => {
    const { given, expected } = s1;
    await signIn("E");
    const before = ok(await call("GET", "/account", as("E")), "E reads the account");
    same([before.notebook, before.kid, before.session.open], [null, 0, false], "an account with no notebook");
    if (!before.serviceKey) throw new Error("the service names no service key: a notebook can't be at the default here");
    state.serviceKey = before.serviceKey;

    const body = {
      notebook,
      proofHash: wire(expected.keyProofHash),
      device: { id: E, card: card(expected.card), keyring: keyring(expected.keyringForDevice) },
      holders: [
        {
          id: given.holder.id,
          kind: "service",
          sk: state.serviceKey.sk,
          record: await recordFor(s1, { kid: 1, key: bytes(given.notebookKey) }),
          card: card(expected.holderCard),
          keyring: keyring(expected.keyringForHolder),
        },
      ],
    };
    // The same request with a hash that isn't the key's: the service opens the holder, finds that
    // the key in it doesn't match (check 4), and stores nothing.
    const spoiled = refusedRule(await call("POST", "/notebook", { ...as("E"), body: { ...body, proofHash: wire(s4.expected.keyProofHash) } }), "service_holder", "a holder whose key isn't the hash's");
    same(spoiled.check, 4, "which check refused it");
    same(ok(await call("GET", "/account", as("E")), "E reads the account").notebook, null, "nothing was stored");

    const made = ok(await call("POST", "/notebook", { ...as("E"), body }), "E sets up");
    same([made.kid, made.session.open, made.session.device], [1, true, E], "after setup");
    state.held.E = ref.parseKeyring(expected.keyringText);
    state.kid = 1;

    // What the service answers about its holder: nothing sealed where a session has no key, and its card where it has.
    const { holders } = ok(await call("GET", "/holders", as("E")), "E fetches the holders");
    same(holders, [{ id: given.holder.id, kind: "service", sk: state.serviceKey.sk, dead: false }], "the service's holder, to a session that asks for the holders");
    const lists = ok(await call("GET", "/devices", as("E")), "E reads the lists");
    same(lists.holders.map((h) => [h.id, h.kind, h.sk, h.dead, h.by, h.card.kid, h.card.nonce, h.card.ct]), [[given.holder.id, "service", state.serviceKey.sk, false, E, 1, ...Object.values(card(expected.holderCard))]], "the holder list");
    same(lists.handed, [], "the record of hand-overs, before any");
    same((await sessionOf("E")).new, null, "the session that set up is never new");
  });

  step("Spare key 2. E pushes its notebook, sealed under kid 1", async () => {
    const pushed = ok(await call("POST", "/rows", { ...as("E"), body: { put: s2.expected.rows.map((row) => rowToPut(row, 0)) } }), "E pushes");
    same(pushed.put.length, s2.expected.rows.length, "rows stored");
    same((await pullAndOpen("E")).records, s3.expected.records, "the records E opens");
  });

  step("Spare key 3. A second device (F) signs in, asks the service for the keyring, checks it, and joins", async () => {
    const { given, expected } = s3;
    await signIn("F");
    // A session without the key is given nothing sealed for the service's holder.
    same(ok(await call("GET", "/holders", as("F")), "F fetches the holders").holders, [{ id: state.spare, kind: "service", sk: state.serviceKey.sk, dead: false }], "the holders, to F");

    const ask = { device: given.ask.device, public: wire(given.ask.public), platform: given.ask.platform };
    const answer = ok(await call("POST", "/keyring/service", { ...as("F"), body: ask }), "F asks for the keyring");
    same([answer.holder, answer.keyring.kid], [expected.answer.holder, expected.answer.keyring.kid], "the answer's holder and kid");
    // F's own checks: it opens with F's key, names the account's notebook, and its current key is the answer's kid.
    state.held.F = await ref.acceptHandOver({ deviceKey: deviceKey(given.device), notebook, answer: { kid: answer.keyring.kid, ...keyringBytes(answer.keyring) } });
    same(ref.keyringText(state.held.F), s1.expected.keyringText, "the keyring F was handed");
    // Handed the key, F is still signed in and no more, until it joins.
    refused(await call("GET", "/rows?since=0", as("F")), 403, "not_open", "F, before it joins");

    ok(
      await call("POST", "/devices", {
        ...as("F"),
        body: { kid: 1, proof: wire(expected.keyProof), holder: answer.holder, device: { id: F, card: card(expected.card), keyring: keyring(expected.keyringForDevice) } },
      }),
      "F joins",
    );
    same((await pullAndOpen("F")).records, expected.records, "the records F opens");

    // Every device is told: F is on the list, added by the service's holder, and the hand-over is on record.
    const lists = ok(await call("GET", "/devices", as("E")), "E reads the lists");
    same(lists.devices.map((d) => [d.id, d.how, d.by]), [[E, "setup", null], [F, "service", state.spare]], "the device list");
    same(lists.handed.map((h) => [h.device, h.through, h.platform]), [[F, "preview", given.ask.platform]], "the record of hand-overs");
    // F is new to the notebook for seven days; E is not.
    const session = await sessionOf("F");
    const days = (Date.parse(session.new) - Date.now()) / (24 * 60 * 60 * 1000);
    if (!(days > 6.9 && days <= 7)) throw new Error(`F should be new for seven days: ${JSON.stringify(session)}`);
    state.newUntil = session.new;
    same((await sessionOf("E")).new, null, "E is not new");
    refusedRule(await call("POST", "/keyring/service", { ...as("F"), body: ask }), "already_open", "an open session asking for the spare key");
  });

  step("Spare key 4. The first device (E) is removed, from F, and the service checks that its holder opens the new key", async () => {
    const { given, expected } = s4;
    const before = ok(await call("GET", "/devices", as("F")), "F reads the lists");
    const change = {
      kid: 1,
      lists: before.lists,
      proofHash: wire(expected.keyProofHash),
      devices: [{ id: F, card: card(expected.cardF), keyring: keyring(expected.keyringForF) }],
      holders: [{ id: state.spare, card: card(expected.holderCard), keyring: keyring(expected.keyringForHolder) }],
      newHolders: [],
      removeDevices: [given.removed],
      removeHolders: [],
    };
    // The same change with the holder's OLD keyring sealed to it: the spare key couldn't open the
    // new key, so the service refuses the whole change (check 3).
    const stale = { ...change, holders: [{ ...change.holders[0], keyring: keyring(s1.expected.keyringForHolder) }] };
    same(refusedRule(await call("POST", "/notebook/key", { ...as("F"), body: stale }), "service_holder", "a change of key the spare key couldn't follow").check, 3, "which check refused it");
    same(ok(await call("GET", "/account", as("F")), "F reads the account").kid, 1, "the kid, after the refusal");

    same(ok(await call("POST", "/notebook/key", { ...as("F"), body: change }), "F changes the key").kid, 2, "the new kid");
    state.held.F = ref.parseKeyring(expected.keyringText);
    state.kid = 2;
    refused(await call("GET", "/account", as("E")), 401, "sign_in", "E's session, once E is removed");
    await reseal("F", expected.rows, 2);
    // E still holds the old keyring, which opens nothing sealed from now on.
    const refusal = await ref.openRow({ row: rowToPut(expected.onE.row), keyring: state.held.E }).then(() => null, (error) => error);
    same(refusal?.why, expected.onE.refused, "what E can do with a new row");
  });

  step("Spare key 5. F is new to the notebook: the service refuses it the option, a holder, and a way in, and its request to delete waits", async () => {
    const lists = ok(await call("GET", "/devices", as("F")), "F reads the lists");
    // The vectors' own request to turn “End-to-end encryption” on, sent in F's first week.
    const on = refusedRule(await call("POST", "/notebook/key", { ...as("F"), body: turnOn(lists.lists) }), "new_session", "turning the option on, from a session that is new");
    same(on.until, state.newUntil, "until when F is new");
    refusedRule(await call("POST", "/holders", { ...as("F"), body: { lists: lists.lists, kid: 2, holder: recoveryHolder() } }), "new_session", "adding a recovery code");
    refusedRule(await call("POST", "/ways/passkey/options", as("F")), "new_session", "adding a way to sign in");
    // Deleting the account is not refused: it waits seven days, where every device can see it. F cancels its own.
    const asked = ok(await call("DELETE", "/account?platform=web", as("F")), "F asks to delete the account");
    same([asked.deleted, asked.waiting?.what, asked.waiting?.mine], [false, "delete", true], "a request to delete from a session that is new");
    same(Date.parse(asked.waiting.due) - Date.parse(asked.waiting.asked), 7 * 24 * 60 * 60 * 1000, "how long it waits, in milliseconds");
    same(ok(await call("DELETE", "/waiting", as("F")), "F cancels it").canceled, "delete", "what F canceled");
    const after = ok(await call("GET", "/devices", as("F")), "F reads the lists again");
    same([after.kid, after.lists, after.holders.map((h) => h.kind)], [2, lists.lists, ["service"]], "nothing changed");
  });

  if (pass) {
    step("Spare key 6. Seven days on, F turns “End-to-end encryption” on, with a recovery code: the service is never sealed key 3", async () => {
      const { given, expected } = s5;
      await pass(state.tokens.F);
      same((await sessionOf("F")).new, null, "F, once its seven days are up");
      const lists = ok(await call("GET", "/devices", as("F")), "F reads the lists");
      same(ok(await call("POST", "/notebook/key", { ...as("F"), body: turnOn(lists.lists) }), "F turns the option on").kid, 3, "the new kid");
      state.held.F = ref.parseKeyring(expected.keyringText);
      state.kid = 3;
      await reseal("F", expected.rows, 3);

      // No spare key now. A device that signs in is told so, and is given the recovery holder to open.
      await signIn("G");
      const { holders } = ok(await call("GET", "/holders", as("G")), "G fetches the holders");
      same(holders.map((h) => [h.id, h.kind]), [[given.holder.id, "recovery"]], "the holders, with the option on");
      const asked = refused(
        await call("POST", "/keyring/service", { ...as("G"), body: { device: s3.given.ask.device, public: wire(s3.given.ask.public), platform: "web" } }),
        410,
        "gone",
        "asking for a spare key that isn't there",
      );
      same(asked.what, "holder", "what is gone");
      // The recovery code opens the notebook, as it always did.
      const opened = await ref.openHolder({
        secretKey: await ref.codeKey(ref.readRecoveryCode(expected.codeText)),
        kind: "recovery",
        id: holders[0].id,
        notebook,
        sealed: sealedBytes(holders[0].record),
        keyring: keyringBytes(holders[0].keyring),
      });
      same(ref.keyringText(opened.keyring), expected.keyringText, "the keyring the recovery code opens");
    });

    step("Spare key 7. F turns it off again: a new service's holder, checked against the hash the service holds and kid 3", async () => {
      const { given, expected } = s6;
      const lists = ok(await call("GET", "/devices", as("F")), "F reads the lists");
      const holder = {
        id: given.holder.id,
        kind: "service",
        sk: state.serviceKey.sk,
        record: await recordFor(s6, { kid: 3, key: bytes(s5.given.notebookKey) }),
        card: card(expected.holderCard),
        keyring: keyring(expected.keyringForHolder),
      };
      ok(await call("POST", "/holders", { ...as("F"), body: { lists: lists.lists, kid: expected.kid, holder } }), "F adds the service's holder");
      state.spare = given.holder.id;
      const after = ok(await call("GET", "/devices", as("F")), "F reads the lists again");
      same([after.kid, after.holders.map((h) => [h.kind, h.dead ?? null]).sort()], [3, [["recovery", null], ["service", false]]], "the key is unchanged, and both holders stand");
      // A second service's holder is refused while this one stands, before anything of it is opened.
      const second = { ...holder, id: ref.newId() };
      const again = refused(await call("POST", "/holders", { ...as("F"), body: { lists: after.lists, kid: 3, holder: second } }), 409, "exists", "a second service's holder");
      same(again.what, "service", "what exists");
    });
  }

  step("Spare key, beyond the vectors: E, which the newcomer removed, signs in again, is handed the key, is not new, and deletes the account at once", async () => {
    const was = state.tokens.E;
    await signIn("E");
    const device = { id: ref.newId(), key: await ref.generateKeyPair(), sign: (await ref.generateSigningKey()).public };
    // It names the session it last had. The service remembered that one, because a session that
    // was new removed its device while it wasn't new itself.
    const ask = { device: device.id, public: ref.toBase64url(device.key.public), platform: "ios", was };
    const answer = ok(await call("POST", "/keyring/service", { ...as("E"), body: ask }), "E asks for the keyring");
    same([answer.holder, answer.keyring.kid], [state.spare, state.kid], "the answer's holder and kid");
    const held = await ref.acceptHandOver({ deviceKey: device.key, notebook, answer: { kid: answer.keyring.kid, ...keyringBytes(answer.keyring) }, held: state.held.E });
    state.held.E = held;
    same(ref.keyringText(held), ref.keyringText(state.held.F), "the keyring E is handed is the one F holds");

    const key = ref.keyOf(held, held.current);
    const sealedCard = await ref.sealDeviceCard({
      notebookKey: key,
      kid: held.current,
      notebook,
      deviceId: device.id,
      card: ref.deviceCard({ public: device.key.public, sign: device.sign, name: "iPhone", platform: "ios", added: new Date().toISOString() }),
    });
    const sealedRing = await ref.sealKeyring({ keyring: held, recipientPublic: device.key.public });
    const b64 = ref.toBase64url;
    ok(
      await call("POST", "/devices", {
        ...as("E"),
        body: {
          kid: held.current,
          proof: b64(await ref.keyProof(key)),
          holder: answer.holder,
          device: { id: device.id, card: { nonce: b64(sealedCard.nonce), ct: b64(sealedCard.ct) }, keyring: { enc: b64(sealedRing.enc), ct: b64(sealedRing.ct) } },
        },
      }),
      "E joins again",
    );
    same((await pullAndOpen("E")).records, s3.expected.records, "the records E opens with the key it was handed");
    // It joined by the spare key a moment ago, and it is not new: it took its old session's standing.
    same((await sessionOf("E")).new, null, "E, back after a newcomer removed it");
    const lists = ok(await call("GET", "/devices", as("E")), "E reads the lists");
    same(lists.handed.map((h) => h.device), [F, device.id], "the record of hand-overs, oldest first");

    // So it deletes the account at once, and with it the test data this run made.
    same(ok(await call("DELETE", "/account", as("E")), "E deletes the account").deleted, true, "the deletion");
    refused(await call("GET", "/account", as("F")), 401, "sign_in", "F's session, after the account is deleted");
    const again = ok(await call("GET", "/account", { token: await signIn("H") }), "the same name signs in again");
    same([again.notebook, again.kid], [null, 0], "a new, empty account under the same name");
    same(ok(await call("DELETE", "/account", as("H")), "the empty account is deleted too").deleted, true, "the second deletion");
  });

  return out;
}
