// test/desk-sync-fake-service.test.js
//
// The sync's tests run against a stand-in for the notebook service
// (test/helpers/fake-notebook-service.mjs), written by hand to the service's
// order of checks and words. Audit 9 (SY9-2) found it had drifted: it read
// the body's size before the session, called the body's refusal `what:
// "body"`, handed out tokens the service would refuse, and reset the
// revision counter when a notebook was replaced. This file sends the same
// requests to it and to the service's own code
// (test/helpers/real-notebook-service.mjs) and compares what each answers,
// so the next drift fails here. Accounts and sessions are written into the
// real service's database directly: the order of checks is the point, not
// how a session is made.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";

import { createFakeService, setUp } from "./helpers/fake-notebook-service.mjs";
import { notices, realService } from "./helpers/real-notebook-service.mjs";

const BODY_LIMIT = 4 * 1024 * 1024;
const TIME = "2026-11-25T12:00:00.000Z";
const LATER = "2027-11-25T12:00:00.000Z";

const b64url = (bytes) => Buffer.from(bytes).toString("base64url");
const newToken = () => b64url(randomBytes(32));
const hashOf = (token) => b64url(createHash("sha256").update(token).digest());

/**
 * The real service with one account in each state a request can meet: none
 * (no session), signed in to an account with no notebook, signed in to one
 * with a notebook, and open on it. `ids` names the two accounts, for a test
 * that needs them to be UUIDs, as a real account's id is.
 */
function realWorld(ids = { empty: "empty", reader: "reader" }) {
  const service = realService();
  const run = (sql, ...values) => service.sql.prepare(sql).run(...values);
  const account = (id, notebook) => {
    run("INSERT INTO accounts (id, created, notebook, kid, proof_hash, lists, rev) VALUES (?, ?, ?, ?, ?, 1, 7)", id, TIME, notebook, notebook ? 1 : 0, notebook ? b64url(randomBytes(32)) : null);
    run("INSERT INTO ways (id, account, kind, subject, created) VALUES (?, ?, 'passkey', ?, ?)", `way-${id}`, id, `credential-${id}`, TIME);
  };
  const session = (id, { device = null, openKid = 0 } = {}) => {
    const token = newToken();
    run("INSERT INTO sessions (token_hash, account, way, device, open_kid, created, expires) VALUES (?, ?, ?, ?, ?, ?, ?)", hashOf(token), id, `way-${id}`, device, openKid, TIME, LATER);
    return token;
  };
  account(ids.empty, null);
  account(ids.reader, "notebook-1");
  const device = "0b8f5a4e-6a63-4f43-9d3e-0a0c1f2b3c4d";
  run(
    "INSERT INTO devices (account, id, card_kid, card_nonce, card_ct, keyring_kid, keyring_enc, keyring_ct, added, added_how, seen) VALUES (?, ?, 1, 'n', 'c', 1, 'e', 'k', ?, 'setup', ?)",
    ids.reader,
    device,
    TIME,
    TIME,
  );
  return {
    service,
    fetch: (path, init) => service.fetch(`${service.origin}${path}`, init),
    tokens: { none: null, empty: session(ids.empty), signedIn: session(ids.reader), open: session(ids.reader, { device, openKid: 1 }) },
    /** Stands the open account at these counts of its rows, as if it held that much. */
    holding: (rows, bytes) => run("UPDATE accounts SET row_count = ?, row_bytes = ? WHERE id = ?", rows, bytes, ids.reader),
  };
}

/** The stand-in, with the same four states. */
async function fakeWorld() {
  const service = createFakeService({ now: () => TIME });
  const reader = await setUp(service, "reader");
  return {
    service,
    fetch: (path, init) => service.fetch(`https://notebook.example${path}`, init),
    tokens: { none: null, empty: service.signIn("empty"), signedIn: service.signIn("reader"), open: reader.token },
    holding: (rows, bytes) => Object.assign(service.account("reader"), { rowCount: rows, rowBytes: bytes }),
  };
}

/** Sends one request; answers the status and the members a client reads off a refusal. */
async function ask(world, who, method, path, body) {
  const token = world.tokens[who];
  const res = await world.fetch(path, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const answered = JSON.parse(await res.text());
  const { error = null, what, limit, limits, kid } = answered;
  return {
    status: res.status,
    error,
    ...(what === undefined ? {} : { what }),
    ...(limit === undefined ? {} : { limit }),
    ...(limits === undefined ? {} : { limits }),
    ...(kid === undefined || error === null ? {} : { kid }),
  };
}

/** A body a little over the service's limit, still a JSON object. */
const oversized = (fields) => ({ ...fields, pad: "x".repeat(BODY_LIMIT) });

const CASES = [
  ["no session, a body too large: the session is checked first", "none", "POST", "/rows", oversized({ put: [], remove: [] })],
  ["signed in, not open, a body too large: what the route needs of the session comes before the body", "signedIn", "POST", "/rows", oversized({ put: [], remove: [] })],
  ["open, a body too large: the body's own refusal, with its limit and no `what`", "open", "POST", "/rows", oversized({ put: [], remove: [] })],
  ["open, too many rows: the rows' own refusal, `what: \"rows\"`", "open", "POST", "/rows", { put: [], remove: Array.from({ length: 501 }, (_, i) => ({ id: `r${i}`, rev: 1 })) }],
  ["a proof to an account with no notebook, a body too large: no_notebook comes first", "empty", "POST", "/session/proof", oversized({ device: "x", kid: 1, proof: "x" })],
  ["a proof, a body too large: the body after the notebook", "signedIn", "POST", "/session/proof", oversized({ device: "x", kid: 1, proof: "x" })],
  ["a token that isn't one: signed out", "none", "GET", "/account", undefined],
];

test("the stand-in answers as the service does where the order of checks decides the answer", async () => {
  const real = realWorld();
  const fake = await fakeWorld();
  for (const [name, who, method, path, body] of CASES) {
    const want = await ask(real, who, method, path, body);
    const got = await ask(fake, who, method, path, body);
    assert.deepEqual(got, want, name);
  }
  // The answers themselves, so that a change to both at once is seen too.
  assert.deepEqual(await ask(real, "open", "POST", "/rows", oversized({ put: [], remove: [] })), { status: 413, error: "too_large", limit: BODY_LIMIT });
  assert.deepEqual(await ask(real, "signedIn", "POST", "/rows", oversized({ put: [], remove: [] })), { status: 403, error: "not_open", kid: 1 });
});

test("the stand-in holds the account's ceiling as the service does: the same refusal, and the same pushes let through", async () => {
  const real = realWorld();
  const fake = await fakeWorld();
  let made = 0;
  // A row that passes every check: the smallest padded record (256 bytes) and its tag, 272 bytes in all.
  const row = () => ({ v: 1, id: `ceiling-${++made}`, rev: 0, modified: TIME, kid: 1, nonce: "A".repeat(16), ct: "A".repeat(363) });
  const CEILING = { rows: 100_000, bytes: 100_000_000 };
  const cases = [
    ["one row's room, two new rows: refused whole", [CEILING.rows - 1, 0], [row(), row()]],
    ["one row's room, one new row: stored", [CEILING.rows - 1, 0], [row()]],
    ["at the most rows, one more: refused", [CEILING.rows, 0], [row()]],
    ["271 bytes' room, a 272-byte row: refused", [0, CEILING.bytes - 271], [row()]],
    ["272 bytes' room, a 272-byte row: stored", [0, CEILING.bytes - 272], [row()]],
    ["past both already, nothing new: stored", [CEILING.rows + 5, CEILING.bytes + 5], []],
  ];
  for (const [name, [rows, bytes], put] of cases) {
    real.holding(rows, bytes);
    fake.holding(rows, bytes);
    const body = { put, remove: [] };
    const want = await ask(real, "open", "POST", "/rows", body);
    const got = await ask(fake, "open", "POST", "/rows", body);
    assert.deepEqual(got, want, name);
  }
  // The refusal itself, so that a change to both at once is seen too.
  real.holding(CEILING.rows, 0);
  assert.deepEqual(await ask(real, "open", "POST", "/rows", { put: [row()] }), { status: 413, error: "too_large", what: "account", limits: CEILING });
});

test("the stand-in's session tokens have the service's form, and a header that isn't one signs nothing in", async () => {
  const service = createFakeService();
  const token = service.signIn("someone");
  assert.match(token, /^[A-Za-z0-9_-]{43}$/);
  const res = await service.fetch("https://notebook.example/account", { method: "GET", headers: { Authorization: `Bearer ${token}x` } });
  assert.equal(res.status, 401);
  assert.equal(JSON.parse(await res.text()).error, "sign_in");
});

test("replacing the notebook keeps the account's revision counter, as the service does", async () => {
  const service = createFakeService();
  const reader = await setUp(service, "reader");
  const before = service.account("reader");
  before.rev = 12;
  service.replaceNotebook("reader");
  assert.equal(service.account("reader").rev, 12, "the next notebook's rows take revisions past every one a device pulled");
  assert.equal(service.account("reader").waiting, null, "and the request that replaced it is gone");
  assert.ok(reader.token);
});

/* ── A notice from the service, and a suspended account ─────────────────── */

/**
 * Sends one request; answers what a client reads of a notice: the status and
 * the refusal's word, field, and notice, and of a list the kind of each
 * notice, whether it has a reference, and whether it is marked shown (ids
 * and times differ between the two, and are not the point).
 */
async function tell(world, who, method, path, body) {
  const token = world.tokens[who];
  const res = await world.fetch(path, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const answered = JSON.parse(await res.text());
  const brief = (notice) => `${notice.kind}${notice.ref === null ? "" : " ref"}${notice.shown === null ? "" : " shown"}: ${notice.text.slice(0, 24)} ${notice.link}`;
  return {
    status: res.status,
    error: answered.error ?? null,
    ...(answered.field === undefined ? {} : { field: answered.field }),
    ...(answered.kid === undefined || answered.error === undefined ? {} : { kid: answered.kid }),
    ...(answered.notices === undefined ? {} : { notices: answered.notices.map(brief).sort() }),
    ...(answered.suspended === undefined ? {} : { suspended: answered.suspended !== null }),
    ...(answered.notice === undefined ? {} : { notice: answered.notice === null ? null : brief(answered.notice) }),
    ids: (answered.notices ?? []).map((notice) => notice.id),
  };
}
const without = ({ ids, ...rest }) => rest;

test("the stand-in lists, marks, and refuses for a suspended account as the service does", async () => {
  const ids = { empty: randomUUID(), reader: randomUUID() };
  const real = realWorld(ids);
  const fake = await fakeWorld();
  const everyone = ["none", "empty", "signedIn", "open"];
  const same = async (name, who, method, path, body) => {
    const want = await tell(real, who, method, path, body);
    const got = await tell(fake, who, method, path, body);
    assert.deepEqual(without(got), without(want), `${name} (${who})`);
    return { want, got };
  };

  // Nothing to tell: `notices` is an empty list and `suspended` is null, in both.
  for (const who of everyone) await same("nothing to tell", who, "GET", "/account");
  assert.deepEqual(without(await tell(real, "open", "GET", "/account")), { status: 200, error: null, notices: [], suspended: false });

  // The same notices in each, written to the real one as BVJ's script writes them: a demand's
  // and a break-in's to the reader, and a demand's to the account with no notebook.
  const demand = { form: "before", received: "2026-12-14", instrument: "subpoena", issuer: "a court", number: "1", what: "account", answerBy: "2026-12-30" };
  const breach = { learned: "2026-12-14", exposed: "No notebook was opened.", done: "We have closed the way in." };
  const db = real.service.scriptDb;
  const written = [
    ...(await notices.writeNotice(db, "demand", demand, [{ account: ids.reader }])),
    ...(await notices.writeNotice(db, "breach", breach, [{ account: ids.reader }])),
  ];
  const [toEmpty] = await notices.writeNotice(db, "demand", demand, [{ account: ids.empty }]);
  for (const notice of written) fake.service.notice("reader", { kind: notice.kind, text: notice.text, link: notice.link });
  fake.service.notice("empty", { kind: toEmpty.kind, text: toEmpty.text, link: toEmpty.link });

  // Who is listed what: a demand's notice only for the open session, or where there is no notebook.
  const listed = {};
  for (const who of everyone) listed[who] = await same("who is listed what", who, "GET", "/account");
  assert.equal(listed.open.want.notices.length, 2);
  assert.equal(listed.signedIn.want.notices.length, 1);
  assert.match(listed.signedIn.want.notices[0], /^breach ref: /);
  assert.equal(listed.empty.want.notices.length, 1);

  // Who may say a notice was shown, and what a malformed list of ids is answered, in the service's order.
  const bodies = [
    ["no body's ids", {}],
    ["ids that are no list", { ids: "no" }],
    ["no ids", { ids: [] }],
    ["21 ids", { ids: Array.from({ length: 21 }, randomUUID) }],
    ["an id that is no UUID", { ids: [randomUUID(), "3F9A-27C1"] }],
    ["an id that names nothing", { ids: [randomUUID()] }],
    ["a body too large", oversized({ ids: [randomUUID()] })],
  ];
  for (const [name, body] of bodies) for (const who of everyone) await same(name, who, "POST", "/notices/shown", body);
  assert.deepEqual(without(await tell(real, "signedIn", "POST", "/notices/shown", { ids: [] })), { status: 403, error: "not_open", kid: 1 });
  assert.deepEqual(without(await tell(real, "open", "POST", "/notices/shown", { ids: [] })), { status: 400, error: "bad_request", field: "ids" });

  // Marking: each world's own ids, from its own list. The first mark stands, and another account's id is passed over.
  for (const [who, others] of [["open", "empty"], ["empty", "open"]]) {
    const want = await tell(real, who, "POST", "/notices/shown", { ids: [...listed[who].want.ids, ...listed[others].want.ids] });
    const got = await tell(fake, who, "POST", "/notices/shown", { ids: [...listed[who].got.ids, ...listed[others].got.ids] });
    assert.deepEqual(without(got), without(want), `marking (${who})`);
    assert.ok(want.notices.length > 0 && want.notices.every((notice) => / shown: /.test(notice)), `the service marked them (${who})`);
  }
  for (const who of everyone) await same("after the marks", who, "GET", "/account");

  // Suspended: the reader's account, in both. Every route here but the two is refused, after the session and before anything else.
  const suspension = await notices.suspend(db, { account: ids.reader }, { reason: "of a test" });
  fake.service.suspend("reader", suspension.notice.text);
  const requests = [
    ["GET", "/account", undefined],
    ["POST", "/notices/shown", { ids: [randomUUID()] }],
    ["GET", "/rows", undefined],
    ["POST", "/rows", { put: [], remove: [] }],
    ["POST", "/rows", oversized({ put: [], remove: [] })],
    // A device neither world has: "not found" where the account isn't suspended, and `suspended` where it is.
    ["GET", `/keyring?device=${randomUUID()}`, undefined],
    ["POST", "/session/proof", oversized({ device: "x", kid: 1, proof: "x" })],
  ];
  for (const [method, path, body] of requests) for (const who of everyone) await same(`suspended: ${method} ${path}`, who, method, path, body);
  // The answers themselves, so that a change to both at once is seen too.
  const refused = await tell(real, "signedIn", "GET", "/rows");
  assert.deepEqual([refused.status, refused.error], [403, "suspended"]);
  assert.match(refused.notice, /^suspended ref: We have suspended this a \/contact\/$/);
  assert.equal((await tell(real, "open", "GET", "/account")).suspended, true);
  assert.equal((await tell(real, "empty", "GET", "/rows")).error, "not_open", "another account is not suspended");

  // Lifted: both answer as they did before.
  await notices.lift(db, { account: ids.reader });
  fake.service.lift("reader");
  for (const [method, path, body] of requests) for (const who of everyone) await same(`lifted: ${method} ${path}`, who, method, path, body);
  assert.equal((await tell(real, "open", "GET", "/account")).suspended, false);
});
