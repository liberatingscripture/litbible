// A suspended account (STUDY-DESK-ENCRYPTION.md, "The service's interface,"
// "A notice from the service," "A suspended account"): the mark, the refusal
// `suspended` with the notice in its body, the five requests that are still
// answered, and that nothing is deleted.
//
// The routes are read from src/index.js itself, so a route added there is
// refused here by default, and a sixth request answered to a suspended
// account fails this file until the five below say so.
import { env } from "cloudflare:workers";
import { describe, expect, it, vi } from "vitest";
import indexSource from "../src/index.js?raw";
import { runScheduled } from "../src/scheduled.js";
import { SECRET, call, freshAccount } from "./call.js";
import { approve, joinBySpare, must, newDevice, pull, push, rowFor, setUp, signIn, tokenHash } from "./notebook.js";
import { DAY, accountOf, db, liftAccount, madeAt, script, scriptDb, stored, suspendAccount } from "./notices-kit.js";

const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const uuid = () => crypto.randomUUID();
const hex32 = () => uuid().replaceAll("-", "");
const ago = (ms) => new Date(Date.now() - ms).toISOString();

/** The five requests a suspended account is still answered. */
const FIVE = ["GET /account", "POST /notices/shown", "DELETE /session", "DELETE /account", "DELETE /waiting"];

/** The requests that take no session: they begin one, or tell anyone what is here. */
const NO_SESSION = [
  "GET /",
  "POST /preview/session",
  "GET /sign-in",
  "POST /sign-in/challenge",
  "POST /sign-in/passkey/options",
  "POST /sign-in/passkey",
  "POST /sign-in/new-passkey/options",
  "POST /sign-in/new-passkey",
  "POST /sign-in/apple",
  "POST /sign-in/google",
];

// Apple's and Google's requests are routed only where the deployment configures them (made-up
// values, enough to route them: each request here is answered before one is read).
const ON = {
  GOOGLE_CLIENT_IDS: "test-google-client.example",
  APPLE_CLIENT_IDS: "test.example.app",
  APPLE_TEAM_ID: "TESTTEAM01",
  APPLE_KEY_ID: "TESTKEY001",
  APPLE_PRIVATE_KEY: "set, and never read by these tests",
};

/** Every route in src/index.js, as "METHOD /pattern". */
const ROUTED = [...indexSource.matchAll(/\["(GET|POST|PUT|DELETE)", "([^"]+)", \w+\]/g)].map((m) => `${m[1]} ${m[2]}`);
/** A route's pattern as an address a client could ask. */
const addressOf = (route) => {
  const [method, pattern] = route.split(" ");
  const path = pattern.replace("/approvals/:id", `/approvals/${hex32()}`).replace(":id", uuid());
  return { method, path: pattern === "/keyring" ? `${path}?device=${uuid()}` : path };
};
/** The routes that must be refused: every one that takes a session, but the five. */
const REFUSED = ROUTED.filter((route) => !FIVE.includes(route) && !NO_SESSION.includes(route));

const send = (route, token, more = {}) => {
  const { method, path } = addressOf(route);
  return call(method, path, { token, env: ON, body: method === "GET" || method === "DELETE" ? undefined : {}, ...more });
};

/** The suspension's notice as GET /account lists it for a device. */
const noticeOf = async (device) => (await must("GET", "/account", { token: device.token })).notices.find((notice) => notice.kind === "suspended");

/** A notebook whose account is then suspended. Returns { device, account, notice }: the device is open. */
async function suspended(options) {
  const made = await setUp(options);
  const { notice } = await suspendAccount(made.device);
  return { ...made, notice };
}

describe("the route lists here cover src/index.js", () => {
  it("finds every route, the five among them, and nothing listed that isn't routed", () => {
    expect(ROUTED.length).toBeGreaterThan(30);
    expect([...FIVE, ...NO_SESSION].filter((route) => !ROUTED.includes(route))).toEqual([]);
    expect(REFUSED.length).toBe(ROUTED.length - FIVE.length - NO_SESSION.length);
    expect(REFUSED.length).toBeGreaterThan(20);
  });
});

describe("GET /account on a suspended account", () => {
  it("says when it was suspended, and lists the notice that says why", async () => {
    const { device, notice } = await suspended();
    const account = await must("GET", "/account", { token: device.token });
    expect(account.suspended).toMatch(TIME);
    // The mark and the notice are one step of the script's: the account is suspended from the moment its notice was written.
    expect(account.suspended).toBe(notice.posted);
    const listed = account.notices.find((n) => n.id === notice.id);
    expect(listed).toEqual({
      id: notice.id,
      kind: "suspended",
      text:
        "We have suspended this account because it was sending thousands of requests a minute. Syncing has stopped. " +
        "Your Notebook is still on each of your devices, and you can still delete your account. " +
        "If you think we got it wrong, write to us and include the reference below, and we will look again.",
      link: "/contact/",
      posted: notice.posted,
      effective: null,
      significant: false,
      ref: `${notice.id.slice(0, 4)}-${notice.id.slice(4, 8)}`.toUpperCase(),
      shown: null,
    });
    // Everything else about the account is answered as before.
    expect(account).toMatchObject({ kid: 1, session: { open: true, device: device.id } });
  });

  it("answers `suspended: null` for an account that isn't, and again once the suspension is lifted", async () => {
    const { device } = await suspended();
    await liftAccount(device);
    const account = await must("GET", "/account", { token: device.token });
    expect(account.suspended).toBeNull();
    expect(account.notices.filter((n) => n.kind === "suspended")).toEqual([]);
  });
});

describe("every other request from a suspended account is refused `suspended`, with the notice", () => {
  for (const route of REFUSED) {
    it(`${route}`, async () => {
      const { device } = await suspended();
      const notice = await noticeOf(device);
      const res = await send(route, device.token);
      expect(res.status).toBe(403);
      expect(Object.keys(res.body)).toEqual(["time", "error", "message", "notice"]);
      expect(res.body.error).toBe("suspended");
      // The notice as GET /account lists it, so a client can say why without a second request.
      expect(res.body.notice).toEqual(notice);
    });
  }

  it("is refused whatever the session's standing: signed in and no more, new to the notebook, or on an account with no notebook", async () => {
    const { device, account } = await setUp({ spare: true });
    const idle = { token: await signIn(account) };
    const newcomer = await joinBySpare(account);
    await suspendAccount(device);
    // A request that would be `not_open` is `suspended`, and so is one that would be `new_session`.
    for (const who of [device, idle, newcomer]) {
      for (const route of ["GET /rows", "POST /rows", "GET /devices", "POST /holders", "GET /holders", "POST /notebook/replace"]) {
        const res = await send(route, who.token);
        expect([route, res.status, res.body.error]).toEqual([route, 403, "suspended"]);
      }
    }
    const bare = await newDevice(freshAccount("suspended"));
    const { notice } = await suspendAccount(bare);
    const res = await send("POST /notebook", bare.token);
    expect([res.status, res.body.error, res.body.notice.id]).toEqual([403, "suspended", notice.id]);
  });

  it("is refused whatever it sent: the session is checked before the body is read", async () => {
    const { device } = await suspended();
    for (const [body, headers] of [
      ["not json", { "content-type": "text/plain" }],
      ["{", { "content-type": "application/json" }],
      [JSON.stringify({ put: "no" }), { "content-type": "application/json" }],
    ]) {
      const res = await call("POST", "/rows", { token: device.token, body, headers });
      expect([res.status, res.body.error]).toEqual([403, "suspended"]);
    }
    // And an address with an id that names nothing is `suspended` too, never `not_found` or `gone`.
    const res = await call("GET", `/keyring?device=not-an-id`, { token: device.token });
    expect([res.status, res.body.error]).toEqual([403, "suspended"]);
  });

  it("answers `notice: null` where an account is marked and has no notice", async () => {
    // The script writes the two together; this is what the service answers if a mark were ever left alone.
    const { device } = await setUp();
    await db.prepare("UPDATE accounts SET suspended = ? WHERE id = ?").bind(ago(1000), await accountOf(device)).run();
    const res = await call("GET", "/rows", { token: device.token });
    expect([res.status, res.body.error, res.body.notice]).toEqual([403, "suspended", null]);
  });

  it("is `sign_in`, as always, for a request with no session, and for a session that was ended", async () => {
    const { device } = await suspended();
    expect((await call("GET", "/rows")).body.error).toBe("sign_in");
    expect((await call("GET", "/rows", { token: "A".repeat(43) })).body.error).toBe("sign_in");
    await db.prepare("UPDATE sessions SET expires = ? WHERE token_hash = ?").bind(ago(1000), await tokenHash(device)).run();
    const res = await call("GET", "/rows", { token: device.token });
    expect([res.status, res.body.error]).toEqual([401, "sign_in"]);
    // And GET /account, which a suspended account is answered, still needs a session.
    expect((await call("GET", "/account", { token: device.token })).body.error).toBe("sign_in");
  });
});

describe("the five requests a suspended account is still answered", () => {
  it("has exactly five that are answered, and each is one of the five", async () => {
    const { device } = await suspended();
    const answered = [];
    for (const route of ROUTED.filter((r) => !NO_SESSION.includes(r))) {
      // DELETE /session and DELETE /account end what they are asked about, so each gets a session of its own.
      const token = route.startsWith("DELETE /") ? await signIn(device.account) : device.token;
      const res = await send(route, token);
      if (res.body?.error !== "suspended") answered.push(route);
    }
    expect(answered.sort()).toEqual([...FIVE].sort());
  });

  it("1. GET /account: every session of the account reads why", async () => {
    const { device, account, notice } = await suspended();
    const idle = { token: await signIn(account) };
    for (const who of [device, idle]) {
      const res = await call("GET", "/account", { token: who.token });
      expect(res.status).toBe(200);
      expect(res.body.suspended).toBe(notice.posted);
      expect(res.body.notices.map((n) => n.id)).toContain(notice.id);
    }
  });

  it("2. POST /notices/shown: an open session can say the notice was shown, and it stays listed", async () => {
    const { device, notice } = await suspended();
    const res = await call("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] } });
    expect(res.status).toBe(200);
    const mine = res.body.notices.find((n) => n.id === notice.id);
    expect(mine.shown).toMatch(TIME);
    expect((await stored(notice.id)).shown).toBe(mine.shown);
    // The rule for who may mark stands: a session that is signed in and no more is `not_open`, not `suspended`.
    const idle = await signIn(device.account);
    const refusedMark = await call("POST", "/notices/shown", { token: idle, body: { ids: [notice.id] } });
    expect([refusedMark.status, refusedMark.body.error]).toEqual([403, "not_open"]);
  });

  it("3. DELETE /session: a reader can still sign out", async () => {
    const { device } = await suspended();
    const idle = await signIn(device.account);
    expect((await call("DELETE", "/session", { token: idle })).status).toBe(200);
    expect((await call("GET", "/account", { token: idle })).body.error).toBe("sign_in");
    // A device that is signing out is refused DELETE /devices/<id>, and sends DELETE /session instead.
    const out = await call("DELETE", `/devices/${device.id}`, { token: device.token });
    expect([out.status, out.body.error]).toEqual([403, "suspended"]);
    expect((await call("DELETE", "/session", { token: device.token })).status).toBe(200);
  });

  it("4. DELETE /account: an open session deletes the account at once, its notice with it", async () => {
    const { device, notice } = await suspended();
    const account = await accountOf(device);
    const res = await call("DELETE", "/account", { token: device.token });
    expect([res.status, res.body.deleted]).toEqual([200, true]);
    expect(await db.prepare("SELECT COUNT(*) AS n FROM accounts WHERE id = ?").bind(account).first("n")).toBe(0);
    expect(await stored(notice.id)).toBeNull();
  });

  it("4, continued: from a session that can't open the notebook the request waits seven days, and is carried out when it falls due", async () => {
    const { device } = await suspended();
    const account = await accountOf(device);
    const idle = await signIn(device.account);
    const res = await call("DELETE", "/account?platform=web", { token: idle });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ deleted: false, waiting: { what: "delete", platform: "web", mine: true } });
    // Every session reads it, as on any account.
    expect((await must("GET", "/account", { token: device.token })).waiting).toMatchObject({ what: "delete", mine: false });
    // The hourly run still carries out a deletion that falls due.
    const did = await runScheduled(env, res.body.waiting.due);
    expect(did.deleted).toBeGreaterThanOrEqual(1);
    expect(await db.prepare("SELECT COUNT(*) AS n FROM accounts WHERE id = ?").bind(account).first("n")).toBe(0);
  });

  it("4, continued: an account with no notebook is deleted at once", async () => {
    const bare = await newDevice(freshAccount("suspended"));
    await suspendAccount(bare);
    const res = await call("DELETE", "/account", { token: bare.token });
    expect([res.status, res.body.deleted]).toEqual([200, true]);
  });

  it("5. DELETE /waiting: a request that waits can still be canceled, by the rules that stand", async () => {
    const { device } = await setUp();
    const idle = await signIn(device.account);
    await must("DELETE", "/account?platform=web", { token: idle });
    await suspendAccount(device);
    // Another session without the key may not cancel it; the open one, and the one that asked, may.
    const other = await signIn(device.account);
    const no = await call("DELETE", "/waiting", { token: other });
    expect([no.status, no.body.error]).toEqual([403, "not_open"]);
    const yes = await call("DELETE", "/waiting", { token: device.token });
    expect([yes.status, yes.body.canceled]).toEqual([200, "delete"]);
    const none = await call("DELETE", "/waiting", { token: device.token });
    expect([none.status, none.body.error, none.body.what]).toEqual([410, "gone", "waiting"]);
  });
});

describe("signing in is not refused", () => {
  it("gives a suspended account's reader a session on a new device, which reads why and can delete", async () => {
    const { device, account, notice } = await suspended();
    const res = await call("POST", "/preview/session", { body: { secret: SECRET, account } });
    expect(res.status).toBe(200);
    const fresh = res.body.token;
    const read = await must("GET", "/account", { token: fresh });
    expect(read.suspended).toBe(notice.posted);
    expect(read.notices.map((n) => n.id)).toContain(notice.id);
    // It can go no further into the notebook: the keyring and the proof are refused.
    const keyring = await call("GET", `/keyring?device=${device.id}`, { token: fresh });
    expect([keyring.status, keyring.body.error]).toEqual([403, "suspended"]);
    expect((await call("DELETE", "/account?platform=web", { token: fresh })).body).toMatchObject({ deleted: false });
  });

  it("answers the requests that take no session as it always does", async () => {
    await suspended();
    expect((await call("GET", "/")).status).toBe(200);
    expect((await call("GET", "/sign-in")).status).toBe(200);
  });
});

describe("nothing is deleted, and nothing in the notebook changes", () => {
  it("keeps every record, list, key, and session, and syncs again once the suspension is lifted", async () => {
    const { device } = await setUp();
    const second = await approve(device);
    const row = await rowFor(device.held);
    await push(device, [row]);
    const account = await accountOf(device);
    const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE account = ?`).bind(account).first("n");
    const before = { rows: await count("rows"), devices: await count("devices"), holders: await count("holders"), sessions: await count("sessions") };
    const state = () => db.prepare("SELECT notebook, kid, proof_hash, lists, rev, row_count, row_bytes FROM accounts WHERE id = ?").bind(account).first();
    const was = await state();

    await suspendAccount(device);
    for (const route of REFUSED) await send(route, device.token);
    expect({ rows: await count("rows"), devices: await count("devices"), holders: await count("holders"), sessions: await count("sessions") }).toEqual(before);
    expect(await state()).toEqual(was);

    await liftAccount(device);
    // Both devices are open as they were, with no new proof, and read what they wrote.
    for (const who of [device, second]) {
      expect((await must("GET", "/account", { token: who.token })).session.open).toBe(true);
      expect((await pull(who)).rows.map((r) => r.id)).toEqual([row.id]);
    }
    await push(second, [await rowFor(second.held)]);
  });

  it("changes nothing with a refused request: the session isn't made longer, and the device's last seen doesn't move", async () => {
    const { device } = await setUp();
    const hash = await tokenHash(device);
    const account = await accountOf(device);
    // A session near its end, on a device last seen hours ago: any answered request would move both.
    const soon = new Date(Date.now() + 5 * DAY).toISOString();
    const seen = ago(3 * 60 * 60 * 1000);
    const age = () =>
      db.batch([
        db.prepare("UPDATE sessions SET expires = ? WHERE token_hash = ?").bind(soon, hash),
        db.prepare("UPDATE devices SET seen = ? WHERE account = ? AND id = ?").bind(seen, account, device.id),
      ]);
    const read = async () => ({
      expires: await db.prepare("SELECT expires FROM sessions WHERE token_hash = ?").bind(hash).first("expires"),
      seen: await db.prepare("SELECT seen FROM devices WHERE account = ? AND id = ?").bind(account, device.id).first("seen"),
    });
    await age();
    await suspendAccount(device);
    for (const route of ["GET /rows", "POST /rows", "GET /devices"]) expect((await send(route, device.token)).body.error).toBe("suspended");
    expect(await read()).toEqual({ expires: soon, seen });
    // One of the five is answered as always, and does move them.
    await must("GET", "/account", { token: device.token });
    const moved = await read();
    expect(Date.parse(moved.expires)).toBeGreaterThan(Date.parse(soon));
    expect(Date.parse(moved.seen)).toBeGreaterThan(Date.parse(seen));
  });
});

describe("the hourly run and a suspended account", () => {
  /** An account that never set up a notebook, made 40 days ago, with no live session: what the sweep deletes. */
  async function unused() {
    const device = await newDevice(freshAccount("suspended-unused"));
    const account = await accountOf(device);
    await madeAt(device, ago(40 * DAY));
    await db.prepare("UPDATE sessions SET expires = ? WHERE account = ?").bind(ago(1000), account).run();
    return { device, account };
  }
  const exists = async (account) => (await db.prepare("SELECT COUNT(*) AS n FROM accounts WHERE id = ?").bind(account).first("n")) === 1;

  it("never sweeps a suspended account as one that never set up a notebook, and sweeps it once the suspension is lifted", async () => {
    const plain = await unused();
    const held = await unused();
    const { notice } = await suspendAccount(held.device);
    await runScheduled(env);
    expect(await exists(plain.account)).toBe(false);
    expect(await exists(held.account)).toBe(true);
    expect(await stored(notice.id)).not.toBeNull();

    // Its session ran out and was swept with the run above, so the account is named by its id, as BVJ names one.
    await script.lift(scriptDb, { account: held.account });
    await runScheduled(env);
    expect(await exists(held.account)).toBe(false);
  });

  it("still carries out a replacement that was waiting when the account was suspended, and the account stays suspended", async () => {
    const { device } = await setUp();
    const idle = await signIn(device.account);
    const waiting = (await must("POST", "/notebook/replace", { token: idle, body: { platform: "web" } })).waiting;
    const { notice } = await suspendAccount(device);
    const did = await runScheduled(env, waiting.due);
    expect(did.replaced).toBeGreaterThanOrEqual(1);
    const account = await must("GET", "/account", { token: idle });
    expect([account.notebook, account.kid]).toEqual([null, 0]);
    expect(account.suspended).toBe(notice.posted);
    expect(account.notices.map((n) => n.id)).toContain(notice.id);
    // Still suspended: no new notebook is set up until the suspension is lifted.
    const res = await call("POST", "/notebook", { token: idle, body: {} });
    expect([res.status, res.body.error]).toEqual([403, "suspended"]);
  });

  it("keeps a suspension's notice however long ago it was shown", async () => {
    const { device, notice } = await suspended();
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] } });
    await db.prepare("UPDATE notices SET shown = ? WHERE id = ?").bind(ago(400 * DAY), notice.id).run();
    await runScheduled(env);
    expect(await stored(notice.id)).not.toBeNull();
    expect((await noticeOf(device)).id).toBe(notice.id);
  });
});

describe("what a suspended account's requests leave in the log", () => {
  it("writes the route's own pattern, the status, and the word, and no id, reference, or word of the notice", async () => {
    const { device, notice } = await suspended();
    const account = await accountOf(device);
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await call("GET", "/rows", { token: device.token });
      await call("PUT", `/devices/${device.id}`, { token: device.token, body: {} });
      await call("GET", "/account", { token: device.token });
      await call("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] } });
      expect(error).not.toHaveBeenCalled();
      const lines = log.mock.calls.map(([line]) => line);
      expect(lines.map((line) => JSON.parse(line)).map(({ route, status, refused }) => ({ route, status, refused }))).toEqual([
        { route: "GET /rows", status: 403, refused: "suspended" },
        { route: "PUT /devices/:id", status: 403, refused: "suspended" },
        { route: "GET /account", status: 200, refused: undefined },
        { route: "POST /notices/shown", status: 200, refused: undefined },
      ]);
      for (const line of lines) {
        expect(Object.keys(JSON.parse(line)).filter((key) => !["at", "route", "status", "refused", "ms"].includes(key))).toEqual([]);
        for (const secret of [notice.id, notice.id.slice(0, 8), account, device.id, device.token, "thousands", "suspended this account"]) {
          expect(line).not.toContain(secret);
        }
      }
    } finally {
      log.mockRestore();
      error.mockRestore();
    }
  });
});
