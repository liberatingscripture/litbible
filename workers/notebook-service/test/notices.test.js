// A notice from the service (STUDY-DESK-ENCRYPTION.md, "The service's
// interface," "A notice from the service"): `notices` in GET /account, who
// is listed what and for how long, and POST /notices/shown. One test for
// each rule, each from a request a real client would send.
//
// Every notice here is written by the script's own statements
// (test/notices-kit.js), since no request writes one. Time passes by moving
// a notice's dates back in the database, never by waiting.
import { describe, expect, it } from "vitest";
import { MAX_SHOWN_IDS, NOTICE_DAYS } from "../src/notices.js";
import { runScheduled } from "../src/scheduled.js";
import { env } from "cloudflare:workers";
import { call, freshAccount } from "./call.js";
import { approve, catchUp, changeKey, joinBySpare, must, newDevice, setUp, signIn } from "./notebook.js";
import { DAY, accountOf, db, liftAccount, madeAt, marksOf, script, setShown, stored, suspendAccount, toAccount, toEvery } from "./notices-kit.js";

const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const refusal = (res) => ({ status: res.status, ...res.body, time: undefined, message: undefined });
const refused = (status, error, extra = {}) => ({ status, error, ...extra, time: undefined, message: undefined });

/** The notices GET /account lists for a session. */
const listed = async (device) => (await must("GET", "/account", { token: device.token ?? device })).notices;
const idsOf = (notices) => notices.map((notice) => notice.id);
const shown = (device, ids, extra = {}) => call("POST", "/notices/shown", { token: device.token ?? device, body: { ids, ...extra } });
const ago = (ms) => new Date(Date.now() - ms).toISOString();

/**
 * A device signed in to an account that has no notebook. The account is made
 * a day old: the service's clock makes an account and the database's clock
 * writes a notice, and "made before the notice" must not hang on which of two
 * clocks ticked first within one test.
 */
const signedIn = async () => {
  const device = await newDevice(freshAccount("notice"));
  await madeAt(device, ago(DAY));
  return device;
};
/** A first device sets a notebook up, on an account a day old. */
const setUpOld = async (options) => {
  const made = await setUp(options);
  await madeAt(made.device, ago(DAY));
  return made;
};
/** The notices to this device's own account that it is listed: each has a reference, and a notice to every account has none. */
const own = async (device) => (await listed(device)).filter((notice) => notice.ref !== null);
/** A second session of a device's account, signed in and no more. */
const another = async (device) => ({ account: device.account, token: await signIn(device.account) });

/**
 * A test's own notice to every account, with what else the database holds
 * set aside: the tests of one file share a database, and a notice to every
 * account written by an earlier test is listed to every account made before
 * it. `mine` keeps the ones a test wrote.
 */
const only = (notices, ...mine) => notices.filter((notice) => mine.some((own) => own.id === notice.id));

describe("GET /account: notices", () => {
  it("is always a list, and empty where there is nothing to tell", async () => {
    const device = await signedIn();
    const account = await must("GET", "/account", { token: device.token });
    expect(account.notices).toEqual([]);
    expect(account.suspended).toBeNull();
  });

  it("carries a notice to the account with every member, in order, and its reference", async () => {
    const device = await signedIn();
    const written = await toAccount(device, "demand");
    const [notice] = await own(device);
    expect(Object.keys(notice)).toEqual(["id", "kind", "text", "link", "posted", "effective", "significant", "ref", "shown"]);
    expect(notice).toEqual({
      id: written.id,
      kind: "demand",
      text: script.demandWords({
        form: "before",
        received: "2026-12-14",
        instrument: "subpoena",
        issuer: "the Superior Court of California, County of Alameda",
        number: "RG-2026-1234",
        what: "account",
        answerBy: "2026-12-30",
      }),
      link: "/privacy/#privacy-legal",
      posted: expect.stringMatching(TIME),
      effective: null,
      significant: false,
      // The first eight hexadecimal digits of the id, in capitals.
      ref: `${written.id.slice(0, 4)}-${written.id.slice(4, 8)}`.toUpperCase(),
      shown: null,
    });
    expect(notice.id).toMatch(UUID);
    expect(notice.ref).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}$/);
  });

  it("carries a changed policy's notice with its day, whether it is significant, and no reference", async () => {
    const device = await signedIn();
    const plain = await toEvery("policy", { effective: "2031-03-12" });
    const weighty = await toEvery("policy", { which: "terms", effective: "2031-04-01", significant: true });
    const all = await listed(device);
    const first = all.find((notice) => notice.id === plain.id);
    const second = all.find((notice) => notice.id === weighty.id);
    expect(first).toMatchObject({ id: plain.id, kind: "policy", link: "/privacy/", effective: "2031-03-12", significant: false, ref: null, shown: null });
    expect(first.text).toBe("Our Privacy Policy changes on March 12, 2031. We now say how long a notice is kept. You can read the change now.");
    expect(second).toMatchObject({ id: weighty.id, kind: "policy", link: "/terms/", effective: "2031-04-01", significant: true, ref: null });
  });

  it("lists them oldest first, a notice to the account among the notices to every account", async () => {
    const device = await signedIn();
    const a = await toEvery("breach");
    const b = await toAccount(device, "demand");
    const c = await toEvery("policy", { effective: "2031-05-01" });
    // Written in the order a, b, c; then each is given a time of its own, the middle one the oldest.
    const at = (notice, when) => db.prepare("UPDATE notices SET posted = ? WHERE id = ?").bind(when, notice.id).run();
    await at(b, ago(3 * 60_000));
    await at(a, ago(2 * 60_000));
    await at(c, ago(60_000));
    expect(idsOf(only(await listed(device), a, b, c))).toEqual([b.id, a.id, c.id]);
    // Two written at the same moment are listed by id, so the order never changes between two reads.
    const same = ago(30_000);
    await at(a, same);
    await at(c, same);
    expect(idsOf(only(await listed(device), a, c))).toEqual([a.id, c.id].sort());
  });

  it("answers every signed-in session of the account, open or not", async () => {
    const { device } = await setUpOld();
    const policy = await toEvery("policy", { effective: "2031-06-01" });
    const second = await another(device);
    expect((await must("GET", "/account", { token: second.token })).session.open).toBe(false);
    expect(idsOf(only(await listed(device), policy))).toEqual([policy.id]);
    expect(idsOf(only(await listed(second), policy))).toEqual([policy.id]);
  });

  it("lists a notice to one account to that account's sessions and to no other's", async () => {
    const mine = await signedIn();
    const theirs = await signedIn();
    const notice = await toAccount(mine, "breach");
    expect(idsOf(await own(mine))).toEqual([notice.id]);
    expect(await own(theirs)).toEqual([]);
  });
});

describe("a notice to every account, and how old an account must be", () => {
  it("offers a break-in's notice to an account made before it was written, and to none made after", async () => {
    const before = await signedIn();
    const notice = await toEvery("breach");
    expect(notice.before).toBe(notice.posted);
    await madeAt(before, new Date(Date.parse(notice.posted) - 1).toISOString());
    const after = await signedIn();
    await madeAt(after, new Date(Date.parse(notice.posted) + 1).toISOString());
    expect(idsOf(await listed(before))).toContain(notice.id);
    expect(idsOf(await listed(after))).not.toContain(notice.id);
  });

  it("does not offer it to an account made at the very moment it was written: made before means earlier", async () => {
    const device = await signedIn();
    const notice = await toEvery("breach");
    await madeAt(device, notice.posted);
    expect(idsOf(await listed(device))).not.toContain(notice.id);
    await madeAt(device, new Date(Date.parse(notice.posted) - 1).toISOString());
    expect(idsOf(await listed(device))).toContain(notice.id);
  });

  it("offers a changed policy until the start of its effective day (UTC): an account made later agreed to the terms as changed", async () => {
    const notice = await toEvery("policy", { effective: "2031-07-15" });
    expect(notice.before).toBe("2031-07-15T00:00:00.000Z");
    const early = await signedIn();
    const late = await signedIn();
    // An account made between the day the change was posted and the day it takes effect is offered it.
    await madeAt(early, "2031-07-14T23:59:59.999Z");
    await madeAt(late, "2031-07-15T00:00:00.000Z");
    expect(idsOf(await listed(early))).toContain(notice.id);
    expect(idsOf(await listed(late))).not.toContain(notice.id);
  });

  it("offers a policy that changed at once to the accounts made before it was written, though its day began earlier", async () => {
    const day = new Date().toISOString().slice(0, 10);
    const device = await signedIn();
    const notice = await toEvery("policy", { effective: day, atOnce: true });
    // The start of the day is already past, so the later of the two times is the moment it was written.
    expect(notice.before).toBe(notice.posted);
    expect(notice.text).toMatch(/^Our Privacy Policy changed on .*You can read it now\.$/);
    expect(idsOf(await listed(device))).toContain(notice.id);
  });

  it("stays offered past its day to an account that hasn't been shown it", async () => {
    const device = await signedIn();
    const notice = await toEvery("policy", { effective: "2020-01-01", atOnce: true });
    // Written long ago, and in effect long ago: still listed, since it was never shown.
    await db.prepare("UPDATE notices SET posted = ?, before = ? WHERE id = ?").bind(ago(400 * DAY), ago(400 * DAY), notice.id).run();
    await madeAt(device, ago(500 * DAY));
    expect(idsOf(await listed(device))).toContain(notice.id);
  });
});

describe("how long a notice is listed after it is shown", () => {
  it(`lists a notice to the account, with when it was shown, for ${NOTICE_DAYS} days and no longer`, async () => {
    const device = await signedIn();
    const notice = await toAccount(device, "demand");
    await setShown(notice, ago(NOTICE_DAYS * DAY - 60_000));
    const [still] = (await listed(device)).filter((n) => n.id === notice.id);
    expect(still.shown).toMatch(TIME);
    await setShown(notice, ago(NOTICE_DAYS * DAY + 1000));
    expect(idsOf(await listed(device))).not.toContain(notice.id);
  });

  it("does the same for a notice to every account, by this account's own mark", async () => {
    const device = await signedIn();
    const other = await signedIn();
    const notice = await toEvery("breach");
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] } });
    await setShown(notice, ago(NOTICE_DAYS * DAY - 60_000), device);
    expect((await listed(device)).find((n) => n.id === notice.id).shown).toMatch(TIME);
    await setShown(notice, ago(NOTICE_DAYS * DAY + 1000), device);
    expect(idsOf(await listed(device))).not.toContain(notice.id);
    // Another account, which was never shown it, is still listed it, with no mark.
    expect((await listed(other)).find((n) => n.id === notice.id).shown).toBeNull();
  });
});

describe("a demand's notice is listed only for an open session", () => {
  it("is listed for the open session and not for one that is signed in and no more", async () => {
    const { device } = await setUpOld();
    const notice = await toAccount(device, "demand");
    const second = await another(device);
    expect(idsOf(await own(device))).toEqual([notice.id]);
    expect(await own(second)).toEqual([]);
  });

  it("is listed for a session that is new to the notebook: it is open, and can read it", async () => {
    const { device, account } = await setUpOld({ spare: true });
    const notice = await toAccount(device, "demand");
    const newcomer = await joinBySpare(account);
    expect((await must("GET", "/account", { token: newcomer.token })).session.new).toMatch(TIME);
    expect(idsOf(await own(newcomer))).toEqual([notice.id]);
  });

  it("is listed for every signed-in session where the account has no notebook: none can be open there", async () => {
    const device = await signedIn();
    const notice = await toAccount(device, "demand");
    expect(idsOf(await own(device))).toEqual([notice.id]);
    expect(idsOf(await own(await another(device)))).toEqual([notice.id]);
  });

  it("is not listed for a session that fell behind a change of key, until it has caught up", async () => {
    const { device } = await setUpOld();
    const second = await approve(device);
    const notice = await toAccount(device, "demand");
    expect(idsOf(await own(second))).toEqual([notice.id]);
    // A change of key closes every session but the one that made it.
    await changeKey(device);
    expect(idsOf(await own(device))).toEqual([notice.id]);
    expect(await own(second)).toEqual([]);
    await catchUp(second);
    expect(idsOf(await own(second))).toEqual([notice.id]);
  });

  it("holds every other kind back from no signed-in session", async () => {
    const { device } = await setUpOld();
    const breach = await toAccount(device, "breach");
    const second = await another(device);
    expect(idsOf(await own(second))).toEqual([breach.id]);
  });
});

describe("POST /notices/shown", () => {
  it("marks each notice shown at that moment, and answers the list as it then stands", async () => {
    const { device } = await setUpOld();
    const demand = await toAccount(device, "demand");
    const every = await toEvery("policy", { effective: "2031-08-01" });
    const before = Date.now();
    const res = await shown(device, [demand.id, every.id]);
    expect(res.status).toBe(200);
    expect(Object.keys(res.body)).toEqual(["time", "notices"]);
    const mine = only(res.body.notices, demand, every);
    expect(idsOf(mine).sort()).toEqual([demand.id, every.id].sort());
    for (const notice of mine) {
      expect(notice.shown).toMatch(TIME);
      expect(Date.parse(notice.shown)).toBeGreaterThanOrEqual(before);
    }
    // The answer is the list GET /account gives.
    expect(only(await listed(device), demand, every)).toEqual(mine);
  });

  it("is the account's mark, not the device's: every other session of the account sees it shown", async () => {
    const { device } = await setUpOld();
    const breach = await toAccount(device, "breach");
    const every = await toEvery("breach");
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [breach.id, every.id] } });
    const second = await another(device);
    const seen = only(await listed(second), breach, every);
    expect(seen).toHaveLength(2);
    for (const notice of seen) expect(notice.shown).toMatch(TIME);
    // And a mark of a notice to every account is one account's: another account still has none.
    const stranger = await signedIn();
    expect((await listed(stranger)).find((n) => n.id === every.id).shown).toBeNull();
    expect(Object.keys(await marksOf(every))).toEqual([await accountOf(device)]);
  });

  it("lets the first mark stand: marking again changes nothing, and nothing unmarks", async () => {
    const { device } = await setUpOld();
    const demand = await toAccount(device, "demand");
    const every = await toEvery("breach");
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [demand.id, every.id] } });
    // Each mark is moved to a time of the test's own, recent enough to be listed, so a second mark would show.
    const first = ago(3 * DAY);
    await setShown(demand, first);
    await setShown(every, first, device);
    const again = await shown(device, [demand.id, every.id]);
    expect(again.status).toBe(200);
    expect(only(again.body.notices, demand, every).map((n) => n.shown)).toEqual([first, first]);
    expect((await stored(demand.id)).shown).toBe(first);
    expect(Object.values(await marksOf(every))).toEqual([first]);
  });

  it("marks an id sent twice once", async () => {
    const device = await signedIn();
    const breach = await toAccount(device, "breach");
    const res = await shown(device, [breach.id, breach.id, breach.id]);
    expect(res.status).toBe(200);
    expect(res.body.notices.filter((n) => n.id === breach.id)).toHaveLength(1);
    expect((await stored(breach.id)).shown).toMatch(TIME);
  });

  it(`takes ${MAX_SHOWN_IDS} ids, and ignores a member it doesn't know`, async () => {
    const device = await signedIn();
    const breach = await toAccount(device, "breach");
    const ids = [...Array.from({ length: MAX_SHOWN_IDS - 1 }, () => crypto.randomUUID()), breach.id];
    const res = await shown(device, ids, { device: "ignored" });
    expect(res.status).toBe(200);
    expect(res.body.notices.find((n) => n.id === breach.id).shown).toMatch(TIME);
  });

  it("is refused as malformed for anything but 1 to 20 ids, each a UUID, naming the member", async () => {
    const device = await signedIn();
    const bad = async (body) => refusal(await call("POST", "/notices/shown", { token: device.token, body }));
    const uuid = () => crypto.randomUUID();
    expect(await bad({})).toEqual(refused(400, "bad_request", { field: "ids" }));
    expect(await bad({ ids: uuid() })).toEqual(refused(400, "bad_request", { field: "ids" }));
    expect(await bad({ ids: [] })).toEqual(refused(400, "bad_request", { field: "ids" }));
    expect(await bad({ ids: Array.from({ length: MAX_SHOWN_IDS + 1 }, uuid) })).toEqual(refused(400, "bad_request", { field: "ids" }));
    expect(await bad({ ids: [uuid(), "3F9A-27C1"] })).toEqual(refused(400, "bad_request", { field: "ids[1]" }));
    expect(await bad({ ids: [uuid().toUpperCase()] })).toEqual(refused(400, "bad_request", { field: "ids[0]" }));
    expect(await bad({ ids: [uuid(), null] })).toEqual(refused(400, "bad_request", { field: "ids[1]" }));
  });

  it("carries its ids in the body alone: a notice's id in the address is no route", async () => {
    const device = await signedIn();
    const breach = await toAccount(device, "breach");
    const res = await call("POST", `/notices/${breach.id}/shown`, { token: device.token, body: {} });
    expect(refusal(res)).toEqual(refused(404, "not_found"));
    expect((await stored(breach.id)).shown).toBeNull();
  });
});

describe("an id that isn't a notice listed for this session is passed over, never refused", () => {
  it("answers 200 to an id that names nothing, and marks nothing", async () => {
    const device = await signedIn();
    const breach = await toAccount(device, "breach");
    const res = await shown(device, [crypto.randomUUID()]);
    expect(res.status).toBe(200);
    expect(res.body.notices.every((n) => n.shown === null)).toBe(true);
    expect((await stored(breach.id)).shown).toBeNull();
  });

  it("answers the same to another account's notice, and leaves that notice unmarked", async () => {
    const mine = await signedIn();
    const theirs = await signedIn();
    const notice = await toAccount(theirs, "demand");
    const res = await shown(mine, [notice.id]);
    expect(res.status).toBe(200);
    expect(idsOf(res.body.notices)).not.toContain(notice.id);
    expect((await stored(notice.id)).shown).toBeNull();
    // Its own account still reads it as never shown.
    expect((await listed(theirs)).find((n) => n.id === notice.id).shown).toBeNull();
  });

  it("writes no mark for a notice to every account that this account is too new to be offered", async () => {
    const notice = await toEvery("breach");
    const device = await signedIn();
    await madeAt(device, new Date(Date.parse(notice.posted) + 1000).toISOString());
    const res = await shown(device, [notice.id]);
    expect(res.status).toBe(200);
    expect(await marksOf(notice)).toEqual({});
  });

  it("marks the ones that are listed and passes over the rest, in one request", async () => {
    const device = await signedIn();
    const stranger = await signedIn();
    const breach = await toAccount(device, "breach");
    const theirs = await toAccount(stranger, "breach");
    const res = await shown(device, [crypto.randomUUID(), theirs.id, breach.id]);
    expect(res.status).toBe(200);
    expect((await stored(breach.id)).shown).toMatch(TIME);
    expect((await stored(theirs.id)).shown).toBeNull();
  });

  it("does not mark a suspension's notice that was left on an account that isn't suspended", async () => {
    const device = await signedIn();
    // Half of a suspension: the notice written, the account never marked. No device is listed it.
    const account = await accountOf(device);
    const notice = script.makeNotice("suspended", { reason: "of a test" }, { account });
    await db.prepare(script.sql.insert(notice, [{ id: notice.id, account }])).run();
    expect(await own(device)).toEqual([]);
    expect((await shown(device, [notice.id])).status).toBe(200);
    expect((await stored(notice.id)).shown).toBeNull();
  });
});

describe("who may say a notice was shown", () => {
  it("refuses a session that is signed in and no more, on an account with a notebook: not_open", async () => {
    const { device } = await setUpOld();
    const notice = await toAccount(device, "breach");
    const second = await another(device);
    // It is listed the notice, and shows it: it only can't put it away for the reader's own devices.
    expect(idsOf(await own(second))).toEqual([notice.id]);
    expect(refusal(await shown(second, [notice.id]))).toEqual(refused(403, "not_open", { kid: 1 }));
    expect((await stored(notice.id)).shown).toBeNull();
  });

  it("refuses a session that is new to the notebook, by the rule new_session, with until", async () => {
    const { device, account } = await setUpOld({ spare: true });
    const demand = await toAccount(device, "demand");
    const newcomer = await joinBySpare(account);
    const until = (await must("GET", "/account", { token: newcomer.token })).session.new;
    expect(idsOf(await own(newcomer))).toEqual([demand.id]);
    expect(refusal(await shown(newcomer, [demand.id]))).toEqual(refused(422, "not_allowed", { rule: "new_session", until }));
    expect((await stored(demand.id)).shown).toBeNull();
    // The reader's own device still reads it as never shown, and can put it away.
    expect((await own(device))[0].shown).toBeNull();
    expect((await shown(device, [demand.id])).status).toBe(200);
  });

  it("lets a session that was new send the mark once its seven days are up", async () => {
    const { device, account } = await setUpOld({ spare: true });
    const notice = await toAccount(device, "breach");
    const newcomer = await joinBySpare(account);
    expect((await shown(newcomer, [notice.id])).status).toBe(422);
    const hash = await db.prepare("SELECT token_hash FROM sessions WHERE account = ? AND device = ?").bind(await accountOf(newcomer), newcomer.id).first("token_hash");
    await db.prepare("UPDATE sessions SET opened = ? WHERE token_hash = ?").bind(ago(8 * DAY), hash).run();
    expect((await shown(newcomer, [notice.id])).status).toBe(200);
    expect((await stored(notice.id)).shown).toMatch(TIME);
  });

  it("lets any signed-in session mark where the account has no notebook", async () => {
    const device = await signedIn();
    const notice = await toAccount(device, "demand");
    const second = await another(device);
    expect((await shown(second, [notice.id])).status).toBe(200);
    expect((await stored(notice.id)).shown).toMatch(TIME);
  });

  it("checks the session before the body: a session that may not mark is told so whatever it sent", async () => {
    const { device } = await setUpOld();
    const second = await another(device);
    for (const body of [{}, { ids: [] }, { ids: "no" }]) {
      expect(refusal(await call("POST", "/notices/shown", { token: second.token, body }))).toEqual(refused(403, "not_open", { kid: 1 }));
    }
    const res = await call("POST", "/notices/shown", { token: second.token, body: "not json", headers: { "content-type": "text/plain" } });
    expect(refusal(res)).toEqual(refused(403, "not_open", { kid: 1 }));
  });

  it("answers sign_in to a request with no session, as every request does", async () => {
    expect(refusal(await call("POST", "/notices/shown", { body: { ids: [crypto.randomUUID()] } }))).toEqual(refused(401, "sign_in"));
  });
});

describe("deleting an account deletes every notice to it and every mark of its", () => {
  it("removes them with the account, and leaves a notice to every account and other accounts' marks", async () => {
    const device = await signedIn();
    const stranger = await signedIn();
    const demand = await toAccount(device, "demand");
    const every = await toEvery("breach");
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [demand.id, every.id] } });
    await must("POST", "/notices/shown", { token: stranger.token, body: { ids: [every.id] } });
    const account = await accountOf(device);
    const strangers = await accountOf(stranger);
    expect(Object.keys(await marksOf(every)).sort()).toEqual([account, strangers].sort());

    expect(await must("DELETE", "/account", { token: device.token })).toMatchObject({ deleted: true });
    expect(await stored(demand.id)).toBeNull();
    expect(await db.prepare("SELECT COUNT(*) AS n FROM notices WHERE account = ?").bind(account).first("n")).toBe(0);
    expect(await db.prepare("SELECT COUNT(*) AS n FROM notice_marks WHERE account = ?").bind(account).first("n")).toBe(0);
    // The notice to every account is no one's, and stays; so does the other account's mark of it.
    expect(await stored(every.id)).not.toBeNull();
    expect(Object.keys(await marksOf(every))).toEqual([strangers]);
  });

  it("removes them when a request to delete falls due, and when the unused account is swept", async () => {
    const { device } = await setUpOld();
    const breach = await toAccount(device, "breach");
    const second = await another(device);
    const waiting = (await must("DELETE", "/account?platform=web", { token: second.token })).waiting;
    await runScheduled(env, waiting.due);
    expect(await stored(breach.id)).toBeNull();

    // An account that never set up a notebook, made long ago, with no live session: the sweep takes it.
    const unused = await signedIn();
    const theirs = await toAccount(unused, "breach");
    await madeAt(unused, ago(40 * DAY));
    await db.prepare("UPDATE sessions SET expires = ? WHERE account = ?").bind(ago(1000), await accountOf(unused)).run();
    await runScheduled(env);
    expect(await stored(theirs.id)).toBeNull();
  });

  it("keeps them when the notebook is replaced: the account stays, and so does what it was told", async () => {
    const { device } = await setUpOld();
    const demand = await toAccount(device, "demand");
    const second = await another(device);
    expect(await own(second)).toEqual([]);
    const waiting = (await must("POST", "/notebook/replace", { token: second.token, body: { platform: "web" } })).waiting;
    await runScheduled(env, waiting.due);
    expect(await stored(demand.id)).not.toBeNull();
    // The account has no notebook now, so every signed-in session is listed the demand's notice.
    expect(idsOf(await own(second))).toEqual([demand.id]);
  });
});

describe("the hourly run", () => {
  it(`deletes a notice to one account ${NOTICE_DAYS} days after it was shown, to the millisecond, and counts it`, async () => {
    // Whatever earlier tests left to sweep goes first, so the count below is this test's own.
    await runScheduled(env);
    const device = await signedIn();
    const due = await toAccount(device, "demand");
    const notYet = await toAccount(device, "breach");
    const time = new Date().toISOString();
    await setShown(due, new Date(Date.parse(time) - NOTICE_DAYS * DAY).toISOString());
    await setShown(notYet, new Date(Date.parse(time) - NOTICE_DAYS * DAY + 1).toISOString());
    const did = await runScheduled(env, time);
    expect(did.swept.notices).toBe(1);
    expect(await stored(due.id)).toBeNull();
    expect(await stored(notYet.id)).not.toBeNull();
    // One more millisecond, and the second goes too.
    expect((await runScheduled(env, new Date(Date.parse(time) + 1).toISOString())).swept.notices).toBe(1);
    expect(await stored(notYet.id)).toBeNull();
  });

  it("keeps a notice that was never shown for as long as the account, however old it is", async () => {
    const device = await signedIn();
    const notice = await toAccount(device, "demand");
    await db.prepare("UPDATE notices SET posted = ? WHERE id = ?").bind(ago(900 * DAY), notice.id).run();
    expect((await runScheduled(env)).swept.notices).toBe(0);
    expect(await stored(notice.id)).not.toBeNull();
    expect(idsOf(await own(device))).toEqual([notice.id]);
  });

  it("keeps a notice to every account, and each account's mark of it, however long ago it was shown", async () => {
    const device = await signedIn();
    const notice = await toEvery("policy", { effective: "2031-09-01" });
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] } });
    await setShown(notice, ago(900 * DAY), device);
    expect((await runScheduled(env)).swept.notices).toBe(0);
    expect(await stored(notice.id)).not.toBeNull();
    // The mark is the record that this reader was shown the change: it stays until the account is deleted.
    expect(Object.keys(await marksOf(notice))).toEqual([await accountOf(device)]);
    // The account is no longer listed it, and marking it again writes nothing new.
    expect(idsOf(await listed(device))).not.toContain(notice.id);
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] } });
    expect(Date.parse(Object.values(await marksOf(notice))[0])).toBeLessThan(Date.now() - 899 * DAY);
  });

  it("removes each account's mark with the notice, when BVJ removes a notice to every account", async () => {
    const device = await signedIn();
    const notice = await toEvery("breach");
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] } });
    expect(Object.keys(await marksOf(notice))).toHaveLength(1);
    await db.prepare(script.sql.remove(notice.id)).run();
    expect(await stored(notice.id)).toBeNull();
    expect(await marksOf(notice)).toEqual({});
    expect(idsOf(await listed(device))).not.toContain(notice.id);
  });
});

describe("a suspension's notice is listed for as long as the account is suspended", () => {
  it("is listed while the account is suspended, however long ago it was shown, and not after it is lifted", async () => {
    const device = await signedIn();
    const { notice } = await suspendAccount(device);
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] } });
    await setShown(notice, ago(400 * DAY));
    const [still] = await own(device);
    expect(still).toMatchObject({ id: notice.id, kind: "suspended", link: "/contact/" });
    expect(still.shown).toMatch(TIME);
    await liftAccount(device);
    expect(await own(device)).toEqual([]);
  });
});
