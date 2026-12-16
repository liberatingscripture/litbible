// The script that writes a notice (scripts/notice-lib.mjs): the only writer
// of one, and of an account's `suspended`. Its form checks, the approved
// words of each kind, word for word, its statements, and the steps of each
// use, run against the tests' own database one statement at a time, as
// Wrangler would run them. Nothing here needs a Cloudflare account.
//
// The command line itself (scripts/notice.mjs: arguments, --dry-run, the
// "yes," and Wrangler) loads only in Node, and is tested in the root suite
// (test/notebook-notice-script.test.js).
import { beforeEach, describe, expect, it } from "vitest";
import { call, freshAccount } from "./call.js";
import { must, newDevice, setUp } from "./notebook.js";
import { DAY, PARTS, accountOf, db, marksOf, script, scriptDb, stored } from "./notices-kit.js";

const { NoticeError } = script;
const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const uuid = () => crypto.randomUUID();
const ago = (ms) => new Date(Date.now() - ms).toISOString();

/** A device signed in to an account a day old, with no notebook. */
async function signedIn() {
  const device = await newDevice(freshAccount("script"));
  const account = await accountOf(device);
  await db.prepare("UPDATE accounts SET created = ? WHERE id = ?").bind(ago(DAY), account).run();
  return { device, account };
}
/**
 * What GET /account says of a device's account: whether it is suspended, and
 * the notices to that account itself. Each of those has a reference, and a
 * notice to every account has none: the tests of this file share a database,
 * and one written to every account by an earlier test is listed here too.
 */
async function told(device) {
  const account = await must("GET", "/account", { token: device.token });
  return { suspended: account.suspended, notices: account.notices.filter((notice) => notice.ref !== null) };
}
const listed = async (device) => (await told(device)).notices;
const refuses = (run, pattern) => expect(run).toThrow(pattern);
const refusesAsync = (promise, pattern) => expect(promise).rejects.toThrow(pattern);

beforeEach(() => {
  scriptDb.ran.length = 0;
});

describe("a notice's form", () => {
  it("takes words of 1 to 1,000 characters, counted in UTF-16 code units", () => {
    expect(script.needText("A.")).toBe("A.");
    expect(script.needText("x".repeat(1000))).toHaveLength(1000);
    refuses(() => script.needText("x".repeat(1001)), /at most 1000 characters, and these are 1001/);
    refuses(() => script.needText(""), NoticeError);
    refuses(() => script.needText(null), NoticeError);
    // A character outside the Basic Multilingual Plane counts as two.
    expect(script.needText("😀".repeat(500))).toHaveLength(1000);
    refuses(() => script.needText("😀".repeat(500) + "x"), /at most 1000/);
  });

  it("takes a line feed as a new paragraph, and no other control character", () => {
    expect(script.needText("One.\nTwo.")).toBe("One.\nTwo.");
    for (const bad of ["a\tb", "a\rb", "a\r\nb", "a\u0000b", "a\u001fb", "a\u007fb", "a\u0085b", "a\u009fb"]) {
      refuses(() => script.needText(bad), /control character/);
    }
    for (const bad of ["One.\n\nTwo.", "\nOne.", "One.\n", " One.", "One. ", "One.\n Two."]) {
      refuses(() => script.needText(bad), /paragraph/);
    }
  });

  it("takes no markup, and no half of a character", () => {
    refuses(() => script.needText("See <b>this</b>."), /no markup/);
    refuses(() => script.needText("a > b"), /no markup/);
    refuses(() => script.needText("a\ud83db"), /half of a character/);
    refuses(() => script.needText("a\ude00"), /half of a character/);
  });

  it("takes a link that is a path on litbible.net, or none", () => {
    for (const good of [null, "/", "/privacy/", "/privacy/#privacy-legal", "/terms/", "/contact/", "/a-b_c.d/e", `/${"a".repeat(199)}`]) {
      expect(script.needLink(good)).toBe(good);
    }
    for (const bad of ["", "privacy/", "https://litbible.net/privacy/", "http://x", "/a b", "/a?b=c", "/é", "/a%20b", "/a:b", "/a@b", "/a\\b", `/${"a".repeat(200)}`, 7, undefined]) {
      refuses(() => script.needLink(bad), NoticeError);
    }
    // Two slashes would be a site's name to a client that resolved the link, where it should only append it.
    for (const bad of ["//evil.example/", "/a//b", "//"]) refuses(() => script.needLink(bad), /\/\//);
  });

  it("takes a day that is on the calendar", () => {
    expect(script.needDay("2027-03-12")).toBe("2027-03-12");
    expect(script.needDay("2028-02-29")).toBe("2028-02-29");
    for (const bad of ["2027-02-29", "2026-02-30", "2026-13-01", "2026-00-10", "2026-04-31", "12/14/2026", "2026-12-14T00:00:00Z", "2026-1-5", "", null, 20261214]) {
      refuses(() => script.needDay(bad), NoticeError);
    }
    expect(script.longDate("2026-12-14")).toBe("December 14, 2026");
    expect(script.longDate("2027-01-05")).toBe("January 5, 2027");
  });

  it("makes a reference of an id's first eight digits, and reads one back however a reader wrote it", () => {
    expect(script.referenceOf("3f9a27c1-5b6d-4e7f-8a9b-0c1d2e3f4a5b")).toBe("3F9A-27C1");
    for (const written of ["3F9A-27C1", "3f9a-27c1", "3F9A27C1", " 3f9a27c1 ", "Reference: 3F9A-27C1.", "reference 3f9a-27c1"]) {
      expect(script.needReference(written)).toBe("3f9a27c1");
    }
    for (const bad of ["", "3F9A", "3F9A-27C", "3F9A-27C1-00", "XXXX-YYYY", "3f9a27c1-5b6d-4e7f-8a9b-0c1d2e3f4a5b", null]) {
      refuses(() => script.needReference(bad), NoticeError);
    }
  });

  it("holds each kind to who it is written to, and to its own members", () => {
    const base = { id: uuid(), text: "Words.", link: "/privacy/", effective: null, significant: false };
    const account = uuid();
    expect(script.checkNotice({ ...base, kind: "breach", account: null })).toEqual({ ...base, kind: "breach", account: null });
    expect(script.checkNotice({ ...base, kind: "breach", account }).account).toBe(account);
    expect(script.checkNotice({ ...base, kind: "policy", account: null, effective: "2027-03-12", significant: true }).significant).toBe(true);
    refuses(() => script.checkNotice({ ...base, kind: "policy", account, effective: "2027-03-12" }), /every account/);
    refuses(() => script.checkNotice({ ...base, kind: "policy", account: null }), /takes effect/);
    refuses(() => script.checkNotice({ ...base, kind: "policy", account: null, effective: "2027-03-12", significant: 1 }), /true or false/);
    refuses(() => script.checkNotice({ ...base, kind: "demand", account: null }), /one account/);
    refuses(() => script.checkNotice({ ...base, kind: "suspended", account: null }), /one account/);
    refuses(() => script.checkNotice({ ...base, kind: "breach", account: null, effective: "2027-03-12" }), /Only a changed policy/);
    refuses(() => script.checkNotice({ ...base, kind: "breach", account: null, significant: true }), /Only a changed policy/);
    refuses(() => script.checkNotice({ ...base, kind: "notice", account: null }), /kind is one of/);
    refuses(() => script.checkNotice({ ...base, kind: "breach", account: "Jane Reader" }), /UUID/);
    refuses(() => script.checkNotice({ ...base, id: "1", kind: "breach", account: null }), /UUID/);
    // Nothing else comes back with it.
    expect(Object.keys(script.checkNotice({ ...base, kind: "breach", account: null, posted: "x", extra: 1 }))).toEqual(["id", "account", "kind", "text", "link", "effective", "significant"]);
  });
});

describe("the words of each kind, as BVJ took them on 2026-12-14", () => {
  const demand = PARTS.demand;

  it("a legal demand, before anything is handed over", () => {
    expect(script.demandWords(demand)).toBe(
      "On December 14, 2026, we received a subpoena from the Superior Court of California, County of Alameda, number RG-2026-1234, " +
        "that requires us to give details about your account. We have to answer by December 30, 2026, and we have given nothing yet. " +
        "If you want to oppose it, you may want a lawyer’s help before that date. If you write to us about this, include the reference below.",
    );
  });

  it("a legal demand, afterward: a court forbade telling, the law did, or it had to be answered at once", () => {
    const after = { ...demand, form: "after", answerBy: undefined, gave: "2026-12-20" };
    expect(script.demandWords({ ...after, instrument: "warrant", what: "notebook", why: "court", until: "2027-01-05" })).toBe(
      "On December 14, 2026, a search warrant from the Superior Court of California, County of Alameda, number RG-2026-1234, " +
        "required us to give what is in your Notebook. We gave it on December 20, 2026. " +
        "We could not tell you first because a court forbade it until January 5, 2027. If you write to us about this, include the reference below.",
    );
    // The third reason, for a silence the law set with no court (BVJ, 2026-12-15; the spec's "Still open," 154).
    expect(script.demandWords({ ...after, why: "law", until: "2027-06-01" })).toBe(
      "On December 14, 2026, a subpoena from the Superior Court of California, County of Alameda, number RG-2026-1234, " +
        "required us to give details about your account. We gave it on December 20, 2026. " +
        "We could not tell you first because the law forbade it until June 1, 2027. If you write to us about this, include the reference below.",
    );
    expect(script.demandWords({ ...after, instrument: "order", what: "locked", why: "at-once" })).toBe(
      "On December 14, 2026, a court order from the Superior Court of California, County of Alameda, number RG-2026-1234, " +
        "required us to give your Notebook’s locked records, which we cannot open while end-to-end encryption is on. We gave it on December 20, 2026. " +
        "We could not tell you first because it had to be answered at once. If you write to us about this, include the reference below.",
    );
  });

  it("names what was demanded as one of three things, and the demand as one of three", () => {
    const what = (value) => /to give (.*?)\. We have to answer/.exec(script.demandWords({ ...demand, what: value }))[1];
    expect(what("account")).toBe("details about your account");
    expect(what("notebook")).toBe("what is in your Notebook");
    expect(what("locked")).toBe("your Notebook’s locked records, which we cannot open while end-to-end encryption is on");
    const instrument = (value) => /we received (.*?) from/.exec(script.demandWords({ ...demand, instrument: value }))[1];
    // The fourth name is BVJ's of 2026-12-15 (the spec's "Still open," 154).
    expect([instrument("warrant"), instrument("order"), instrument("subpoena"), instrument("letter")]).toEqual([
      "a search warrant",
      "a court order",
      "a subpoena",
      "a national security letter",
    ]);
    // And in the sentence written afterward, which begins with it.
    const after = { ...demand, form: "after", answerBy: undefined, gave: "2026-12-20", issuer: "the Federal Bureau of Investigation", number: "NSL-26-1234" };
    expect(script.demandWords({ ...after, instrument: "letter", why: "law", until: "2027-06-01" })).toBe(
      "On December 14, 2026, a national security letter from the Federal Bureau of Investigation, number NSL-26-1234, " +
        "required us to give details about your account. We gave it on December 20, 2026. " +
        "We could not tell you first because the law forbade it until June 1, 2027. If you write to us about this, include the reference below.",
    );
    refuses(() => script.demandWords({ ...demand, what: "everything" }), /--what is one of: account, notebook, locked/);
    for (const name of ["request", "nsl", "Letter", "a national security letter", "toString"]) {
      refuses(() => script.demandWords({ ...demand, instrument: name }), /--instrument is one of: warrant, order, subpoena, letter\./);
    }
  });

  it("refuses a demand's notice with a part missing, misplaced, or malformed", () => {
    for (const name of ["received", "instrument", "issuer", "number", "what", "answerBy"]) {
      refuses(() => script.demandWords({ ...demand, [name]: undefined }), NoticeError);
    }
    refuses(() => script.demandWords({ ...demand, form: "soon" }), /--form is one of: before, after/);
    refuses(() => script.demandWords({ ...demand, form: undefined }), /--form/);
    // Each form takes its own parts and no other's.
    refuses(() => script.demandWords({ ...demand, gave: "2026-12-20" }), /--gave belongs/);
    refuses(() => script.demandWords({ ...demand, why: "at-once" }), /--why belongs/);
    const after = { ...demand, form: "after", answerBy: undefined, gave: "2026-12-20" };
    refuses(() => script.demandWords({ ...after, answerBy: "2026-12-30", why: "at-once" }), /--answer-by belongs/);
    refuses(() => script.demandWords({ ...after }), /--why is one of: court, law, at-once/);
    // A reason is one of the three approved, by its own name: no other word, and nothing an object inherits.
    for (const why of ["forbidden", "Court", "court ", "the law", "toString", "constructor", ["court"], 1]) {
      refuses(() => script.demandWords({ ...after, why, until: "2027-01-05" }), /--why is one of: court, law, at-once/);
    }
    // A silence has the day it ended, whoever set it; a demand answered at once has none.
    refuses(() => script.demandWords({ ...after, why: "court" }), /YYYY-MM-DD/);
    refuses(() => script.demandWords({ ...after, why: "law" }), /YYYY-MM-DD/);
    refuses(() => script.demandWords({ ...after, why: "law", until: "June 1" }), /YYYY-MM-DD/);
    refuses(() => script.demandWords({ ...after, why: "at-once", until: "2027-01-05" }), /--until belongs with --why court or --why law/);
    refuses(() => script.demandWords({ ...after, gave: undefined, why: "at-once" }), /YYYY-MM-DD/);
    // A part is one line, and finishes no sentence of its own.
    refuses(() => script.demandWords({ ...demand, issuer: "the Superior Court." }), /leave its own off/);
    refuses(() => script.demandWords({ ...demand, issuer: "the Superior\nCourt" }), /one line/);
    refuses(() => script.demandWords({ ...demand, number: " 12" }), /begin or end with a space/);
    refuses(() => script.demandWords({ ...demand, number: "x".repeat(101) }), /at most 100/);
    refuses(() => script.demandWords({ ...demand, received: "December 14" }), /YYYY-MM-DD/);
  });

  it("a suspended account, and one that is to be closed", () => {
    const words =
      "We have suspended this account because it was sending thousands of requests a minute. Syncing has stopped. " +
      "Your Notebook is still on each of your devices, and you can still delete your account. " +
      "If you think we got it wrong, write to us and include the reference below, and we will look again.";
    expect(script.suspendedWords(PARTS.suspended)).toBe(words);
    expect(script.suspendedWords({ ...PARTS.suspended, closeOn: "2027-01-14" })).toBe(
      `${words} If it is still suspended on January 14, 2027, we will close it and delete what our service holds for it.`,
    );
    refuses(() => script.suspendedWords({}), /reason/);
    refuses(() => script.suspendedWords({ reason: "it broke the rules." }), /leave its own off/);
    refuses(() => script.suspendedWords({ reason: "x".repeat(201) }), /at most 200/);
    refuses(() => script.suspendedWords({ reason: "of this", closeOn: "soon" }), /YYYY-MM-DD/);
  });

  it("a break-in, with and without what a reader should do", () => {
    const parts = { learned: "2026-12-14", exposed: "No Notebook was opened.", done: "We have closed the way in.", todo: "You don’t need to do anything." };
    expect(script.breachWords(parts)).toBe(
      "On December 14, 2026, we learned that someone got into the LIT Bible account service without permission. " +
        "No Notebook was opened. We have closed the way in. You don’t need to do anything. " +
        "The top of our privacy policy says what we know, and we will add to it as we learn more.",
    );
    expect(script.breachWords({ ...parts, todo: undefined })).toBe(
      "On December 14, 2026, we learned that someone got into the LIT Bible account service without permission. " +
        "No Notebook was opened. We have closed the way in. " +
        "The top of our privacy policy says what we know, and we will add to it as we learn more.",
    );
    refuses(() => script.breachWords({ ...parts, exposed: "No Notebook was opened" }), /whole sentence/);
    refuses(() => script.breachWords({ ...parts, done: undefined }), /missing/);
    refuses(() => script.breachWords({ ...parts, learned: undefined }), /YYYY-MM-DD/);
  });

  it("a changed policy: the privacy policy, the Terms, or both, ahead of its day or at once", () => {
    const what = "We now say how long a notice is kept.";
    const words = (which, atOnce) => script.policyWords({ which, effective: "2027-03-12", what, atOnce });
    expect(words("privacy")).toBe(`Our Privacy Policy changes on March 12, 2027. ${what} You can read the change now.`);
    expect(words("terms")).toBe(`Our Terms of Use change on March 12, 2027. ${what} You can read the change now.`);
    expect(words("both")).toBe(`Our Privacy Policy and Terms of Use change on March 12, 2027. ${what} You can read the change now.`);
    expect(words("privacy", true)).toBe(`Our Privacy Policy changed on March 12, 2027. ${what} You can read it now.`);
    expect(words("terms", true)).toBe(`Our Terms of Use changed on March 12, 2027. ${what} You can read it now.`);
    expect(words("both", true)).toBe(`Our Privacy Policy and Terms of Use changed on March 12, 2027. ${what} You can read it now.`);
    refuses(() => words("cookies"), /--which is one of: privacy, terms, both/);
    refuses(() => script.policyWords({ which: "privacy", effective: "2027-03-12", what: "It changes" }), /whole sentence/);
  });

  it("writes “Notebook” with its capital wherever a notice's own words name it (BVJ, 2026-12-16)", () => {
    // A client shows `text` as it comes, and each writes “Notebook” around it (BDR's request).
    // No part given here names one, so each one found is the frame's own.
    const after = { ...demand, form: "after", answerBy: undefined, gave: "2026-12-20" };
    const every = [];
    for (const what of ["account", "notebook", "locked"]) {
      every.push(script.demandWords({ ...demand, what }));
      for (const reason of [{ why: "court", until: "2027-01-05" }, { why: "law", until: "2027-01-05" }, { why: "at-once" }]) {
        every.push(script.demandWords({ ...after, what, ...reason }));
      }
    }
    every.push(script.suspendedWords(PARTS.suspended), script.suspendedWords({ ...PARTS.suspended, closeOn: "2027-01-14" }));
    every.push(script.breachWords({ learned: "2026-12-14", exposed: "Nothing was opened.", done: "We have closed the way in.", todo: "You don’t need to do anything." }));
    for (const which of ["privacy", "terms", "both"]) {
      for (const atOnce of [false, true]) every.push(script.policyWords({ which, effective: "2027-03-12", what: "We now say how long a notice is kept.", atOnce }));
    }
    expect(every.length).toBe(21);
    for (const words of every) expect(words).not.toMatch(/notebook/);
    // A demand for what is in it or for its locked records (four forms each), and a suspension's two.
    expect(every.filter((words) => words.includes("Notebook")).length).toBe(10);
  });

  it("gives each kind its link, and a changed policy the page that changed", () => {
    const account = uuid();
    expect(script.makeNotice("demand", PARTS.demand, { account }).link).toBe("/privacy/#privacy-legal");
    expect(script.makeNotice("suspended", PARTS.suspended, { account }).link).toBe("/contact/");
    expect(script.makeNotice("breach", PARTS.breach).link).toBe("/privacy/");
    expect(script.makeNotice("policy", PARTS.policy).link).toBe("/privacy/");
    expect(script.makeNotice("policy", { ...PARTS.policy, which: "terms" }).link).toBe("/terms/");
    expect(script.makeNotice("policy", { ...PARTS.policy, which: "both", link: "/terms/" }).link).toBe("/terms/");
    refuses(() => script.makeNotice("policy", { ...PARTS.policy, which: "both" }), /say which with --link/);
    refuses(() => script.makeNotice("policy", { ...PARTS.policy, which: "both", link: "/contact/" }), /\/privacy\/ or \/terms\//);
    refuses(() => script.makeNotice("policy", { ...PARTS.policy, which: "privacy", link: "/terms/" }), /That policy's page is \/privacy\//);
  });

  it("makes a whole, checked notice with an id of its own, and refuses words that come to more than 1,000 characters", () => {
    const account = uuid();
    const one = script.makeNotice("demand", PARTS.demand, { account });
    const two = script.makeNotice("demand", PARTS.demand, { account });
    expect(one.id).not.toBe(two.id);
    expect(one).toMatchObject({ account, kind: "demand", effective: null, significant: false });
    expect(script.makeNotice("policy", { ...PARTS.policy, significant: true })).toMatchObject({ account: null, effective: "2027-03-12", significant: true });
    expect(script.makeNotice("policy", PARTS.policy).significant).toBe(false);
    const long = { ...PARTS.breach, exposed: `${"x".repeat(398)}.`, done: `${"y".repeat(398)}.`, todo: `${"z".repeat(398)}.` };
    refuses(() => script.makeNotice("breach", long), /at most 1000 characters, and these are \d+/);
    refuses(() => script.makeNotice("other", {}), /kind is one of/);
  });
});

describe("how a value is written into a statement", () => {
  it("quotes a plain value, and writes anything else as the hexadecimal of its UTF-8 bytes", () => {
    expect(script.literal(null)).toBe("NULL");
    expect(script.literal(true)).toBe("1");
    expect(script.literal(false)).toBe("0");
    expect(script.literal("/privacy/#privacy-legal")).toBe("'/privacy/#privacy-legal'");
    expect(script.literal("2026-12-14T18:35:09.978Z")).toBe("'2026-12-14T18:35:09.978Z'");
    expect(script.literal("it's")).toBe("CAST(X'69742773' AS TEXT)");
    expect(script.literal("’")).toBe("CAST(X'e28099' AS TEXT)");
    for (const awkward of ["a'b", 'a"b', "a\\b", "a;b", "a\nb", "a%b", "a`b", "a$b", "a*b", "a=b", "é", "😀"]) {
      expect(script.literal(awkward)).toMatch(/^CAST\(X'[0-9a-f]+' AS TEXT\)$/);
    }
    refuses(() => script.literal(7), NoticeError);
    refuses(() => script.literal(undefined), NoticeError);
    refuses(() => script.literal("a\ud83d"), NoticeError);
  });

  it("stores words exactly as they were written, whatever is in them, and a client reads them back the same", async () => {
    const { device, account } = await signedIn();
    const text =
      "It’s “quoted,” it's 'quoted', and it is \"quoted\"; a back\\slash; 100% -- not a comment /* nor this */; ¿qué?\n" +
      "A second paragraph: 平和, שלום, εἰρήνη, 😀, and a dollar $1 `tick` ?1 :name @x.";
    const notice = { id: uuid(), account, kind: "breach", text, link: "/privacy/", effective: null, significant: false };
    await scriptDb.write(script.sql.insert(notice, [{ id: notice.id, account }]));
    expect((await stored(notice.id)).text).toBe(text);
    expect((await listed(device)).find((n) => n.id === notice.id).text).toBe(text);
  });

  it("writes every statement as one line of printable ASCII, so no terminal or shell can change it", async () => {
    const { account } = await signedIn();
    await script.writeNotice(scriptDb, "demand", PARTS.demand, [{ account }]);
    await script.writeNotice(scriptDb, "policy", PARTS.policy, "every");
    await script.suspend(scriptDb, { account }, { reason: "it’s a test, with “quotes”" });
    await script.lift(scriptDb, { account });
    expect(scriptDb.ran.length).toBeGreaterThan(10);
    for (const statement of scriptDb.ran) {
      expect(statement).toMatch(/^[\x20-\x7e]+$/);
      expect(statement).not.toContain('"');
      expect(statement).not.toContain("\\");
      expect(statement).not.toContain(";");
    }
  });
});

describe("what the script reads and writes, and nothing else", () => {
  it("names only notices, their marks, an account's id and suspension, and the ways to sign in", async () => {
    const { account } = await signedIn();
    const other = (await signedIn()).account;
    // Every use, start to finish, and every way of finding an account.
    await script.writeNotice(scriptDb, "policy", PARTS.policy, "every");
    const [demand] = await script.writeNotice(scriptDb, "demand", PARTS.demand, [{ account }]);
    await script.writeNotice(scriptDb, "breach", PARTS.breach, [{ account }, { account: other }]);
    await script.describeAccount(scriptDb, { account });
    await script.noticesToAll(scriptDb);
    await script.findByReference(scriptDb, script.referenceOf(demand.id));
    await script.removeNotice(scriptDb, { notice: demand.id });
    await script.suspend(scriptDb, { account }, PARTS.suspended);
    await script.lift(scriptDb, { account });
    const statements = [
      ...scriptDb.ran,
      script.sql.findAccount({ apple: "001234.abcdef.5678" }),
      script.sql.findAccount({ google: "112233445566778899" }),
      script.sql.findAccount({ passkey: "AQIDBAUGBwg" }),
    ];
    const tables = new Set();
    for (const whole of statements) {
      // The values aside (a notice's own words say "notebook"): what is left is the statement's tables and columns.
      const statement = whole.replace(/'[^']*'/g, "''");
      for (const match of statement.matchAll(/\b(?:FROM|JOIN|INTO|UPDATE)\s+([a-z_]+)/g)) tables.add(match[1]);
      // No record, device, holder, keyring, session, or anything else of a reader's.
      expect(statement).not.toMatch(/\b(rows|devices|holders|sessions|remembered|handovers|approvals|waiting|challenges|apple_tokens|guard)\b/);
      // Of an account: its id and whether it is suspended, and no other column.
      expect(statement).not.toMatch(/\b(created|notebook|kid|proof_hash|lists|rev|handle|replaced\w*|row_count|row_bytes|token\w*|keyring\w*|card\w*|record\w*)\b/);
    }
    expect([...tables].sort()).toEqual(["accounts", "notice_marks", "notices", "ways"]);
    // The one write to `accounts` is its `suspended`.
    for (const statement of statements.filter((s) => /^UPDATE accounts/.test(s))) expect(statement).toMatch(/^UPDATE accounts SET suspended = /);
    expect(statements.filter((s) => /^(INSERT INTO|DELETE FROM|UPDATE) (?!notices\b|accounts SET suspended)/.test(s))).toEqual([]);
  });
});

describe("how a person names the one account", () => {
  /** A way in for an account, written as sign-in writes one. */
  const way = (account, kind, subject, more = {}) =>
    db
      .prepare("INSERT INTO ways (id, account, kind, subject, syncs, created, public) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(uuid(), account, kind, subject, more.syncs ?? null, new Date().toISOString(), more.public ?? null)
      .run();

  it("finds it by its own id, by Apple's or Google's account id, and by a passkey's credential id", async () => {
    const { account } = await signedIn();
    const apple = `00${Date.now()}.abcdef0123456789.0042`;
    const google = `11${Date.now()}`;
    const credential = `Q3JlZGVudGlhbC${Date.now()}_-`;
    await way(account, "apple", apple);
    await way(account, "google", google);
    await way(account, "passkey", credential, { syncs: 1, public: "{}" });
    for (const who of [{ account }, { apple }, { google }, { passkey: credential }]) {
      expect(await script.findAccount(scriptDb, who)).toEqual({ id: account, suspended: null });
    }
    // A credential id written as base64 is the same bytes.
    expect((await script.findAccount(scriptDb, { passkey: credential.replace(/_/g, "/").replace(/-/g, "+") })).id).toBe(account);
  });

  it("finds each by its own kind alone: Apple's id is not looked for among Google's", async () => {
    const { account } = await signedIn();
    const subject = `22${Date.now()}`;
    await way(account, "apple", subject);
    await refusesAsync(script.findAccount(scriptDb, { google: subject }), /No account has that id/);
    await refusesAsync(script.findAccount(scriptDb, { passkey: subject }), /No account has that id/);
  });

  it("does not find a passkey that can sign no one in (the preview's made-up ones), and says so when two accounts share one", async () => {
    const one = await signedIn();
    const two = await signedIn();
    const made = `TWFkZVVw${Date.now()}`;
    await way(one.account, "passkey", made, { syncs: 1 });
    await way(two.account, "passkey", made, { syncs: 1 });
    await refusesAsync(script.findAccount(scriptDb, { passkey: made }), /No account has that id/);
  });

  it("finds nothing by a name or an email address, and says what an account is found by", async () => {
    await refusesAsync(script.findAccount(scriptDb, { account: uuid() }), /No account has that id\. An account is found by its own id, Apple's or Google's account id, or a passkey's credential id, and by nothing else\./);
    await refusesAsync(script.findAccount(scriptDb, { account: "Jane Reader" }), /UUID/);
    await refusesAsync(script.findAccount(scriptDb, { apple: "reader@example.com" }), /letters, digits, and periods/);
    await refusesAsync(script.findAccount(scriptDb, { google: "Jane Reader" }), /letters, digits, and periods/);
    await refusesAsync(script.findAccount(scriptDb, { passkey: "not base64url!" }), /credential id/);
    await refusesAsync(script.findAccount(scriptDb, {}), /Name one account/);
    await refusesAsync(script.findAccount(scriptDb, { account: uuid(), apple: "001.a.2" }), /Name one account/);
    // None of those asked the database anything.
    expect(scriptDb.ran).toHaveLength(1);
  });

  it("returns an account's id and whether it is suspended, and nothing else of it", async () => {
    const { device } = await setUp();
    const account = await accountOf(device);
    const found = await script.describeAccount(scriptDb, { account });
    expect(Object.keys(found.account)).toEqual(["id", "suspended"]);
    expect(found.notices).toEqual([]);
  });
});

describe("from a reader back to us: the reference", () => {
  it("finds the notice, and with it the account, from the reference a notice shows", async () => {
    const { device, account } = await signedIn();
    const [written] = await script.writeNotice(scriptDb, "demand", PARTS.demand, [{ account }]);
    const reference = (await listed(device)).find((n) => n.id === written.id).ref;
    const found = await script.findByReference(scriptDb, `Reference: ${reference}.`);
    expect(found.account).toEqual({ id: account, suspended: null });
    expect(found.notice).toMatchObject({ id: written.id, account, kind: "demand" });
    await refusesAsync(script.findByReference(scriptDb, "0000-0000"), /No notice to one account has that reference/);
  });

  it("never finds a notice to every account by a reference: it shows none", async () => {
    const [policy] = await script.writeNotice(scriptDb, "policy", PARTS.policy, "every");
    await refusesAsync(script.findByReference(scriptDb, script.referenceOf(policy.id)), /No notice to one account has that reference/);
  });

  it("makes an id whose reference no other notice to one account shows", async () => {
    const { account } = await signedIn();
    const [first] = await script.writeNotice(scriptDb, "breach", PARTS.breach, [{ account }]);
    // The next id offered begins as the first one does, so it is passed over for the one after.
    const taken = `${first.id.slice(0, 8)}-0000-4000-8000-${Date.now().toString(16).padStart(12, "0")}`;
    const fresh = uuid();
    const offered = [taken, fresh];
    const [second] = await script.writeNotice(scriptDb, "demand", PARTS.demand, [{ account }], { newId: () => offered.shift() });
    expect(second.id).toBe(fresh);
    expect(await stored(taken)).toBeNull();
    await refusesAsync(
      script.writeNotice(scriptDb, "demand", PARTS.demand, [{ account }], { newId: () => taken }),
      /Ten ids in a row/,
    );
  });
});

describe("writing a notice", () => {
  it("writes one to every account, with the database's clock, and reads it back", async () => {
    const before = Date.now();
    const [notice] = await script.writeNotice(scriptDb, "breach", { ...PARTS.breach, todo: "You don’t need to do anything." }, "every");
    expect(notice).toMatchObject({ account: null, kind: "breach", link: "/privacy/", effective: null, significant: 0, shown: null });
    expect(notice.posted).toMatch(TIME);
    expect(Math.abs(Date.parse(notice.posted) - before)).toBeLessThan(60_000);
    expect(notice.before).toBe(notice.posted);
    expect(await stored(notice.id)).toEqual(notice);
  });

  it("writes one to one account, with no time before which an account must have been made", async () => {
    const { account } = await signedIn();
    const [notice] = await script.writeNotice(scriptDb, "demand", PARTS.demand, [{ account }]);
    expect(notice).toMatchObject({ account, kind: "demand", before: null, shown: null });
  });

  it("writes a break-in's notice to each account it reached, each with an id and a reference of its own", async () => {
    const accounts = [];
    for (let i = 0; i < 3; i++) accounts.push((await signedIn()).account);
    const written = await script.writeNotice(scriptDb, "breach", PARTS.breach, accounts.map((account) => ({ account })));
    expect(written.map((n) => n.account).sort()).toEqual([...accounts].sort());
    expect(new Set(written.map((n) => n.id)).size).toBe(3);
    expect(new Set(written.map((n) => script.referenceOf(n.id))).size).toBe(3);
    expect(new Set(written.map((n) => n.text)).size).toBe(1);
    // One statement wrote all three: all of them, or none.
    expect(scriptDb.ran.filter((s) => s.startsWith("INSERT INTO notices"))).toHaveLength(1);
  });

  it(`writes to more than ${script.ACCOUNTS_PER_STATEMENT} accounts in statements of ${script.ACCOUNTS_PER_STATEMENT}`, async () => {
    const accounts = Array.from({ length: script.ACCOUNTS_PER_STATEMENT + 1 }, uuid);
    const made = ago(DAY);
    for (let at = 0; at < accounts.length; at += 50) {
      await db.batch(accounts.slice(at, at + 50).map((id) => db.prepare("INSERT INTO accounts (id, created) VALUES (?, ?)").bind(id, made)));
    }
    const written = await script.writeNotice(scriptDb, "breach", PARTS.breach, accounts.map((account) => ({ account })));
    expect(written).toHaveLength(accounts.length);
    const inserts = scriptDb.ran.filter((s) => s.startsWith("INSERT INTO notices"));
    expect(inserts).toHaveLength(2);
    // A statement is one argument on a command line, which Windows caps at 32,767 characters.
    for (const statement of inserts) expect(statement.length).toBeLessThan(20_000);
    await db.prepare("DELETE FROM accounts WHERE created = ? AND id IN (SELECT value FROM json_each(?))").bind(made, JSON.stringify(accounts)).run();
  });

  it("writes nothing at all when one of the accounts named doesn't exist, or is named twice", async () => {
    const { account } = await signedIn();
    const count = () => db.prepare("SELECT COUNT(*) AS n FROM notices WHERE account = ?").bind(account).first("n");
    await refusesAsync(script.writeNotice(scriptDb, "breach", PARTS.breach, [{ account }, { account: uuid() }]), /No account has that id/);
    await refusesAsync(script.writeNotice(scriptDb, "breach", PARTS.breach, [{ account }, { account }]), /named twice/);
    expect(await count()).toBe(0);
    expect(scriptDb.ran.filter((s) => !s.startsWith("SELECT"))).toEqual([]);
  });

  it("is refused by the database too, whole, when an account is gone as the statement runs", async () => {
    const { account } = await signedIn();
    const gone = uuid();
    const notice = script.makeNotice("breach", PARTS.breach, { account });
    const statement = script.sql.insert(notice, [
      { id: notice.id, account },
      { id: uuid(), account: gone },
    ]);
    await expect(scriptDb.write(statement)).rejects.toThrow(/FOREIGN KEY/);
    expect(await stored(notice.id)).toBeNull();
  });

  it("holds each kind to who it is for, and makes the words before it asks the database anything", async () => {
    const { account } = await signedIn();
    await refusesAsync(script.writeNotice(scriptDb, "policy", PARTS.policy, [{ account }]), /every account/);
    await refusesAsync(script.writeNotice(scriptDb, "demand", PARTS.demand, "every"), /one account/);
    await refusesAsync(script.writeNotice(scriptDb, "demand", PARTS.demand, [{ account }, { account: uuid() }]), /one account/);
    await refusesAsync(script.writeNotice(scriptDb, "suspended", PARTS.suspended, [{ account }]), /written by `suspend`/);
    await refusesAsync(script.writeNotice(scriptDb, "breach", PARTS.breach, []), /Say who the notice is for/);
    await refusesAsync(script.writeNotice(scriptDb, "demand", { ...PARTS.demand, issuer: undefined }, [{ account }]), /missing/);
    await refusesAsync(script.writeNotice(scriptDb, "breach", { ...PARTS.breach, exposed: "no period" }, "every"), /whole sentence/);
    expect(scriptDb.ran).toEqual([]);
  });

  it("refuses a statement for no account, for too many, or for every account and named ones at once", () => {
    const notice = script.makeNotice("breach", PARTS.breach);
    const targets = Array.from({ length: script.ACCOUNTS_PER_STATEMENT + 1 }, () => ({ id: uuid(), account: uuid() }));
    refuses(() => script.sql.insert(notice, []), /1 to 100 accounts/);
    refuses(() => script.sql.insert({ ...notice, account: targets[0].account }, targets), /1 to 100 accounts/);
    refuses(() => script.sql.insert(notice, [{ id: uuid(), account: null }, targets[0]]), /not both at once/);
  });
});

describe("suspending an account, and lifting it", () => {
  it("writes the notice and the mark, the account suspended from the moment its notice was written", async () => {
    const { device, account } = await signedIn();
    const done = await script.suspend(scriptDb, { account }, { reason: "it was sending thousands of requests a minute", closeOn: "2027-01-14" });
    expect(done.account).toEqual({ id: account, suspended: done.notice.posted });
    expect(done.notice).toMatchObject({ account, kind: "suspended", link: "/contact/", shown: null });
    expect(done.notice.text).toMatch(/If it is still suspended on January 14, 2027, we will close it/);
    const read = await told(device);
    expect(read.suspended).toBe(done.notice.posted);
    expect(read.notices.map((n) => n.id)).toEqual([done.notice.id]);
    // The notice is written first and the mark second, so a stop between the two tells no device anything.
    const writes = scriptDb.ran.filter((s) => !s.startsWith("SELECT"));
    expect(writes.map((s) => s.split(" ").slice(0, 2).join(" "))).toEqual(["INSERT INTO", "UPDATE accounts"]);
  });

  it("refuses an account that is suspended already, and changes nothing", async () => {
    const { account } = await signedIn();
    const first = await script.suspend(scriptDb, { account }, PARTS.suspended);
    scriptDb.ran.length = 0;
    await refusesAsync(script.suspend(scriptDb, { account }, { reason: "of something else" }), /suspended already/);
    expect(scriptDb.ran.filter((s) => !s.startsWith("SELECT"))).toEqual([]);
    expect((await script.describeAccount(scriptDb, { account })).notices.map((n) => n.id)).toEqual([first.notice.id]);
  });

  it("recovers from a suspension that stopped partway: the notice alone is listed to no device, and lifting clears it", async () => {
    const { device, account } = await signedIn();
    const notice = script.makeNotice("suspended", PARTS.suspended, { account });
    await scriptDb.write(script.sql.insert(notice, [{ id: notice.id, account }]));
    // Half done: no device is told anything, and no request is refused.
    const read = await told(device);
    expect([read.suspended, read.notices]).toEqual([null, []]);
    expect((await call("POST", "/notebook/replace", { token: device.token, body: { platform: "web" } })).body.error).toBe("no_notebook");
    await refusesAsync(script.suspend(scriptDb, { account }, PARTS.suspended), /stopped partway\. Run `lift` first/);
    const lifted = await script.lift(scriptDb, { account });
    expect(lifted).toEqual({ account: { id: account, suspended: null }, was: null });
    expect(await stored(notice.id)).toBeNull();
    // And now it can be suspended whole.
    expect((await script.suspend(scriptDb, { account }, PARTS.suspended)).account.suspended).toMatch(TIME);
  });

  it("refuses an account that is marked suspended with no notice (a mark left by hand), until it is lifted", async () => {
    const { account } = await signedIn();
    await db.prepare("UPDATE accounts SET suspended = ? WHERE id = ?").bind(ago(1000), account).run();
    await refusesAsync(script.suspend(scriptDb, { account }, PARTS.suspended), /suspended already/);
    expect(scriptDb.ran.filter((s) => !s.startsWith("SELECT"))).toEqual([]);
    await script.lift(scriptDb, { account });
    expect((await script.suspend(scriptDb, { account }, PARTS.suspended)).account.suspended).toMatch(TIME);
  });

  it("refuses the database's own second `suspended` notice for one account", async () => {
    const { account } = await signedIn();
    const one = script.makeNotice("suspended", PARTS.suspended, { account });
    const two = script.makeNotice("suspended", PARTS.suspended, { account });
    await scriptDb.write(script.sql.insert(one, [{ id: one.id, account }]));
    await expect(scriptDb.write(script.sql.insert(two, [{ id: two.id, account }]))).rejects.toThrow(/UNIQUE/);
  });

  it("does not mark an account that has no `suspended` notice", async () => {
    const { device, account } = await signedIn();
    await scriptDb.write(script.sql.suspendMark(account));
    expect((await must("GET", "/account", { token: device.token })).suspended).toBeNull();
  });

  it("lifts a suspension: the mark first, then the notice, and says since when it had been suspended", async () => {
    const { device, account } = await signedIn();
    const done = await script.suspend(scriptDb, { account }, PARTS.suspended);
    scriptDb.ran.length = 0;
    const lifted = await script.lift(scriptDb, { account });
    expect(lifted).toEqual({ account: { id: account, suspended: null }, was: done.notice.posted });
    expect(await stored(done.notice.id)).toBeNull();
    const read = await told(device);
    expect([read.suspended, read.notices]).toEqual([null, []]);
    const writes = scriptDb.ran.filter((s) => !s.startsWith("SELECT"));
    expect(writes.map((s) => s.split(" ").slice(0, 2).join(" "))).toEqual(["UPDATE accounts", "DELETE FROM"]);
    // Lifting an account that isn't suspended changes nothing and is no fault.
    expect((await script.lift(scriptDb, { account })).was).toBeNull();
  });

  it("leaves every other notice to the account where it was", async () => {
    const { account } = await signedIn();
    const [demand] = await script.writeNotice(scriptDb, "demand", PARTS.demand, [{ account }]);
    await script.suspend(scriptDb, { account }, PARTS.suspended);
    await script.lift(scriptDb, { account });
    expect((await script.describeAccount(scriptDb, { account })).notices.map((n) => n.id)).toEqual([demand.id]);
  });
});

describe("removing a notice", () => {
  it("removes one by its id or by its reference, and every mark that an account was shown it", async () => {
    const { device, account } = await signedIn();
    const [every] = await script.writeNotice(scriptDb, "breach", PARTS.breach, "every");
    const [own] = await script.writeNotice(scriptDb, "demand", PARTS.demand, [{ account }]);
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [every.id, own.id] } });
    expect(Object.keys(await marksOf(every))).toEqual([account]);
    expect((await script.removeNotice(scriptDb, { notice: every.id })).id).toBe(every.id);
    expect(await stored(every.id)).toBeNull();
    expect(await marksOf(every)).toEqual({});
    expect((await script.removeNotice(scriptDb, { reference: script.referenceOf(own.id) })).id).toBe(own.id);
    expect(await listed(device)).toEqual([]);
  });

  it("refuses a suspension's notice, which goes when the suspension is lifted", async () => {
    const { account } = await signedIn();
    const done = await script.suspend(scriptDb, { account }, PARTS.suspended);
    await refusesAsync(script.removeNotice(scriptDb, { notice: done.notice.id }), /run `lift`/);
    await refusesAsync(script.removeNotice(scriptDb, { reference: script.referenceOf(done.notice.id) }), /run `lift`/);
    expect(await stored(done.notice.id)).not.toBeNull();
  });

  it("says so when the notice named isn't there, or is named two ways or none", async () => {
    await refusesAsync(script.removeNotice(scriptDb, { notice: uuid() }), /No notice has that id/);
    await refusesAsync(script.removeNotice(scriptDb, { notice: "3F9A-27C1" }), /UUID/);
    await refusesAsync(script.removeNotice(scriptDb, {}), /Name the notice/);
    await refusesAsync(script.removeNotice(scriptDb, { notice: uuid(), reference: "3F9A-27C1" }), /Name the notice/);
  });
});

describe("listing", () => {
  it("lists the notices to every account, oldest first, with how many accounts have been shown each", async () => {
    const { device } = await signedIn();
    const [notice] = await script.writeNotice(scriptDb, "breach", PARTS.breach, "every");
    const before = (await script.noticesToAll(scriptDb)).find((n) => n.id === notice.id);
    expect(before.marks).toBe(0);
    await must("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] } });
    const all = await script.noticesToAll(scriptDb);
    expect(all.find((n) => n.id === notice.id).marks).toBe(1);
    expect(all.every((n) => n.account === null)).toBe(true);
    expect(all.map((n) => n.posted)).toEqual([...all.map((n) => n.posted)].sort());
  });
});

describe("a dry run", () => {
  /** A database that is asked nothing: it answers what each read assumed, and writes nowhere. */
  const dry = () => {
    const seen = [];
    return {
      dry: true,
      seen,
      read: async (statement, assumed) => (seen.push(statement), assumed),
      write: async (statement) => void seen.push(statement),
    };
  };

  it("goes through every step of every use, and leaves the database exactly as it was", async () => {
    const { account } = await signedIn();
    const snapshot = async () => ({
      notices: await db.prepare("SELECT COUNT(*) AS n FROM notices").first("n"),
      marks: await db.prepare("SELECT COUNT(*) AS n FROM notice_marks").first("n"),
      suspended: await db.prepare("SELECT COUNT(*) AS n FROM accounts WHERE suspended IS NOT NULL").first("n"),
    });
    const was = await snapshot();
    const none = dry();
    await script.writeNotice(none, "policy", PARTS.policy, "every");
    await script.writeNotice(none, "demand", PARTS.demand, [{ account }]);
    await script.writeNotice(none, "demand", PARTS.demand, [{ apple: "001234.abcdef.5678" }]);
    await script.writeNotice(none, "breach", PARTS.breach, [{ google: "1122" }, { passkey: "AQID" }]);
    await script.suspend(none, { account }, PARTS.suspended);
    await script.lift(none, { account });
    await script.lift(none, (await script.findByReference(none, "3F9A-27C1")).account.id ? { account } : {});
    await script.removeNotice(none, { notice: uuid() });
    await script.removeNotice(none, { reference: "3F9A-27C1" });
    await script.describeAccount(none, { account });
    await script.noticesToAll(none);
    expect(await snapshot()).toEqual(was);
    // It showed what would run: the statements that write among them.
    expect(none.seen.filter((s) => s.startsWith("INSERT INTO notices")).length).toBe(5);
    expect(none.seen.filter((s) => s.startsWith("UPDATE accounts SET suspended")).length).toBe(3);
    expect(none.seen.filter((s) => s.startsWith("DELETE FROM notices")).length).toBe(4);
  });

  it("still refuses words that can't be written, before it shows anything", async () => {
    const none = dry();
    await refusesAsync(script.writeNotice(none, "demand", { ...PARTS.demand, what: "everything" }, [{ account: uuid() }]), /--what is one of/);
    await refusesAsync(script.suspend(none, { account: uuid() }, { reason: "" }), /reason/);
    expect(none.seen).toEqual([]);
  });
});
