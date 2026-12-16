// test/notebook-notice-script.test.js
//
// The command line that writes a notice from the service
// (workers/notebook-service/scripts/notice.mjs): the only writer of a notice
// and of an account's suspension. Its steps and statements are tested in the
// service's own package, against D1 (test/notice-script.test.js there). This
// file drives the command line itself, which loads only in Node: its
// arguments, `--dry-run`, the "yes" before a write, and what it hands to
// Wrangler.
//
// No Cloudflare account is needed, and Wrangler never runs: a stand-in takes
// each call's arguments, runs the one statement against the service's own
// database (test/helpers/real-notebook-service.mjs: the real migrations on
// node:sqlite), and prints what `wrangler d1 execute --json` prints. What a
// device then reads is asked of the service's own code.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";

import { realService } from "./helpers/real-notebook-service.mjs";
import { main, parseArgs } from "../workers/notebook-service/scripts/notice.mjs";

const TIME = "2026-11-25T12:00:00.000Z";
const LATER = "2031-11-25T12:00:00.000Z";
const b64url = (bytes) => Buffer.from(bytes).toString("base64url");

/** A service with one account that has no notebook, a passkey, Apple, and Google as its ways in, and a session. */
function world() {
  const service = realService();
  const run = (sql, ...values) => service.sql.prepare(sql).run(...values);
  const account = randomUUID();
  const credential = b64url(randomBytes(20));
  run("INSERT INTO accounts (id, created) VALUES (?, ?)", account, TIME);
  run("INSERT INTO ways (id, account, kind, subject, syncs, created, public) VALUES (?, ?, 'passkey', ?, 1, ?, '{}')", randomUUID(), account, credential, TIME);
  run("INSERT INTO ways (id, account, kind, subject, created) VALUES (?, ?, 'apple', '001234.abcdef0123456789.0042', ?)", randomUUID(), account, TIME);
  run("INSERT INTO ways (id, account, kind, subject, created) VALUES (?, ?, 'google', '112233445566778899000', ?)", randomUUID(), account, TIME);
  const token = b64url(randomBytes(32));
  const way = service.sql.prepare("SELECT id FROM ways WHERE account = ? AND kind = 'passkey'").get(account).id;
  run("INSERT INTO sessions (token_hash, account, way, device, open_kid, created, expires) VALUES (?, ?, ?, NULL, 0, ?, ?)", b64url(createHash("sha256").update(token).digest()), account, way, TIME, LATER);

  /** What Wrangler was called with, each time. */
  const calls = [];
  let failing = false;
  /** Wrangler's stand-in: runs the one statement of `--command=`, and prints as `d1 execute --json` does. */
  const wrangler = async (args) => {
    calls.push(args);
    if (failing) return { code: 1, out: JSON.stringify({ error: { text: "Not logged in.", notes: [] } }, null, 2) };
    const statement = args.find((arg) => arg.startsWith("--command=")).slice("--command=".length);
    try {
      const results = service.sql.prepare(statement).all().map((row) => ({ ...row }));
      // Wrangler prints its own lines before the JSON on some runs; the script reads past them.
      return { code: 0, out: ` ⛅️ wrangler 4.0.0\n${JSON.stringify([{ results, success: true, meta: { duration: 0.1 } }], null, 2)}\n` };
    } catch (error) {
      return { code: 1, out: JSON.stringify({ error: { text: String(error.message) } }, null, 2) };
    }
  };

  /** Runs the command line. Answers what it printed, what it asked, and the fault it stopped with, if any. */
  const cli = async (argv, { answers = [] } = {}) => {
    const lines = [];
    const asked = [];
    let fault = null;
    try {
      await main(argv, {
        wrangler,
        say: (line = "") => lines.push(line),
        ask: async (question) => {
          asked.push(question);
          return answers.shift() ?? "";
        },
      });
    } catch (error) {
      fault = error;
    }
    return { out: lines.join("\n"), asked, fault };
  };

  const get = async (path) => {
    const res = await service.fetch(`${service.origin}${path}`, { headers: { Authorization: `Bearer ${token}` } });
    return { status: res.status, body: JSON.parse(await res.text()) };
  };
  const count = (sql) => service.sql.prepare(sql).get().n;
  const state = () => ({
    notices: count("SELECT COUNT(*) AS n FROM notices"),
    marks: count("SELECT COUNT(*) AS n FROM notice_marks"),
    suspended: count("SELECT COUNT(*) AS n FROM accounts WHERE suspended IS NOT NULL"),
  });
  return { service, account, credential, calls, cli, get, state, fail: (on = true) => (failing = on) };
}

const DEMAND = ["--form", "before", "--received", "2026-12-14", "--instrument", "subpoena", "--issuer", "the Superior Court of California, County of Alameda", "--number", "RG-2026-1234", "--what", "account", "--answer-by", "2026-12-30"];
const BREACH = ["--learned", "2026-12-14", "--exposed", "No notebook was opened.", "--done", "We have closed the way in."];
const POLICY = ["--which", "privacy", "--effective", "2031-03-12", "--what", "We now say how long a notice is kept."];

/** Every use that writes, as a command line without `--env` or `--dry-run`. */
const writes = (w) => [
  ["policy", ...POLICY],
  ["demand", "--account", w.account, ...DEMAND],
  ["demand", "--passkey", w.credential, ...DEMAND],
  ["breach", "--every", ...BREACH],
  ["breach", "--account", w.account, ...BREACH],
  ["suspend", "--apple", "001234.abcdef0123456789.0042", "--reason", "it was sending thousands of requests a minute"],
  ["lift", "--account", w.account],
  ["lift", "--ref", "3F9A-27C1"],
  ["remove", "--notice", randomUUID()],
  ["remove", "--ref", "3F9A-27C1"],
];
const reads = (w) => [
  ["find", "--account", w.account],
  ["find", "--google", "112233445566778899000"],
  ["find", "--ref", "3F9A-27C1"],
  ["list"],
];

test("--dry-run calls nothing: Wrangler is never run, nothing is asked, and the database is as it was", async () => {
  const w = world();
  const was = w.state();
  for (const argv of [...writes(w), ...reads(w)]) {
    for (const extra of [["--dry-run"], ["--dry-run", "--env", "production"], ["--env", "preview", "--dry-run", "--yes"]]) {
      const run = await w.cli([...argv, ...extra]);
      assert.equal(run.fault, null, `${argv[0]}: ${run.fault?.message}`);
      assert.match(run.out, /^A DRY RUN: nothing is asked of any database, and nothing is written\.$/m, argv.join(" "));
      assert.deepEqual(run.asked, [], argv.join(" "));
    }
  }
  assert.deepEqual(w.calls, [], "Wrangler was never called");
  assert.deepEqual(w.state(), was);
});

test("--dry-run shows the notice's words and every statement that would run", async () => {
  const w = world();
  const run = await w.cli(["demand", "--account", w.account, ...DEMAND, "--dry-run"]);
  assert.match(run.out, /On December 14, 2026, we received a subpoena from the Superior Court of California, County of Alameda, number RG-2026-1234,/);
  assert.match(run.out, /link {7}\/privacy\/#privacy-legal/);
  assert.match(run.out, /would read {3}SELECT id, suspended FROM accounts WHERE id = '/);
  assert.match(run.out, /would write {2}INSERT INTO notices \(/);
  assert.match(run.out, /Nothing was written\. A real run makes its own id\./);
  const suspend = await w.cli(["suspend", "--account", w.account, "--reason", "of a test", "--dry-run"]);
  assert.match(suspend.out, /would write {2}INSERT INTO notices \(/);
  assert.match(suspend.out, /would write {2}UPDATE accounts SET suspended = /);
});

test("a demand's notice written afterward takes its reason from --why: a court, the law, or at once", async () => {
  const w = world();
  const after = ["demand", "--account", w.account, "--form", "after", "--received", "2026-12-14", "--instrument", "subpoena", "--issuer", "the Superior Court of California, County of Alameda", "--number", "RG-2026-1234", "--what", "account", "--gave", "2026-12-20"];
  const words = async (...why) => {
    const run = await w.cli([...after, ...why, "--dry-run"]);
    assert.equal(run.fault, null, run.fault?.message);
    return /We could not tell you first because ([^.]*)\./.exec(run.out.replace(/\s+/g, " "))[1];
  };
  assert.equal(await words("--why", "court", "--until", "2027-06-01"), "a court forbade it until June 1, 2027");
  // The third reason, for a silence the law set with no court (BVJ, 2026-12-15; the spec's "Still open," 154).
  assert.equal(await words("--why", "law", "--until", "2027-06-01"), "the law forbade it until June 1, 2027");
  assert.equal(await words("--why", "at-once"), "it had to be answered at once");
  for (const [why, message] of [
    [[], /--why is one of: court, law, at-once/],
    [["--why", "forbidden", "--until", "2027-06-01"], /--why is one of: court, law, at-once/],
    [["--why", "law"], /YYYY-MM-DD/],
    [["--why", "at-once", "--until", "2027-06-01"], /--until belongs with --why court or --why law/],
  ]) {
    const run = await w.cli([...after, ...why, "--env", "preview", "--yes"]);
    assert.equal(run.fault?.name, "NoticeError", why.join(" "));
    assert.match(run.fault.message, message, why.join(" "));
  }
  // The fourth name for a demand, a national security letter (BVJ, 2026-12-15), and no fifth.
  const named = (name) => ["demand", "--account", w.account, "--form", "after", "--received", "2026-12-14", "--instrument", name, "--issuer", "the Federal Bureau of Investigation", "--number", "NSL-26-1234", "--what", "account", "--gave", "2026-12-20", "--why", "law", "--until", "2027-06-01", "--dry-run"];
  const letter = await w.cli(named("letter"));
  assert.equal(letter.fault, null, letter.fault?.message);
  assert.match(letter.out.replace(/\s+/g, " "), /On December 14, 2026, a national security letter from the Federal Bureau of Investigation, number NSL-26-1234, required us to give details about your account\./);
  const other = await w.cli(named("request"));
  assert.match(other.fault?.message ?? "", /--instrument is one of: warrant, order, subpoena, letter\./);
  assert.deepEqual(w.calls, [], "Wrangler was never called");
  // And it is written as it was shown.
  const wrote = await w.cli([...after, "--why", "law", "--until", "2027-06-01", "--env", "preview", "--yes"]);
  assert.equal(wrote.fault, null, wrote.fault?.message);
  const [notice] = (await w.get("/account")).body.notices.filter((n) => n.kind === "demand");
  assert.match(notice.text, /We could not tell you first because the law forbade it until June 1, 2027\. If you write to us about this, include the reference below\.$/);
});

test("a fault in the words or the form stops before anything is asked, dry run or not", async () => {
  const w = world();
  const cases = [
    [["demand", "--account", w.account, ...DEMAND.slice(0, -2)], /YYYY-MM-DD/],
    [["demand", "--account", w.account, ...DEMAND, "--why", "at-once"], /--why belongs/],
    [["demand", "--account", "Jane Reader", ...DEMAND], /UUID/],
    [["demand", ...DEMAND], /Name one account/],
    [["policy", "--which", "both", "--effective", "2031-03-12", "--what", "It changes."], /say which with --link/],
    [["policy", ...POLICY.slice(0, 4), "--what", "No period"], /whole sentence/],
    [["breach", ...BREACH], /every account \(--every\) or to the accounts it reached/],
    [["breach", "--every", "--account", w.account, ...BREACH], /every account \(--every\) or to the accounts it reached/],
    [["suspend", "--account", w.account], /reason/],
    [["suspend", "--account", w.account, "--account", randomUUID(), "--reason", "of a test"], /one account/],
    [["remove"], /Name the notice/],
    [["remove", "--notice", randomUUID(), "--ref", "3F9A-27C1"], /Name the notice/],
    [["lift"], /Name the account/],
    [["find"], /Name an account/],
    [["find", "--account", w.account, "--ref", "3F9A-27C1"], /Name an account/],
    [["find", "--ref", "nonsense"], /reference/],
  ];
  for (const [argv, pattern] of cases) {
    for (const extra of [["--dry-run"], ["--env", "preview", "--yes"]]) {
      const run = await w.cli([...argv, ...extra]);
      assert.match(run.fault?.message ?? "(no fault)", pattern, argv.join(" "));
      assert.equal(run.fault.name, "NoticeError");
    }
  }
  assert.deepEqual(w.calls, []);
});

test("a real run needs --env, and an environment that is one of the two", async () => {
  const w = world();
  for (const argv of [...writes(w), ...reads(w)]) {
    assert.match((await w.cli(argv)).fault?.message ?? "", /Give --env preview \(or --env production\), or --dry-run\./, argv.join(" "));
    assert.match((await w.cli([...argv, "--env", "staging"])).fault?.message ?? "", /--env is preview or production\./);
  }
  assert.deepEqual(w.calls, []);
});

test("the arguments: an unknown use or option, a missing value, and an option given twice are refused", () => {
  const fault = (argv) => {
    try {
      parseArgs(argv);
    } catch (error) {
      return error.message;
    }
    return "(no fault)";
  };
  assert.match(fault(["delete"]), /Unknown use: delete/);
  assert.match(fault(["policy", "--account", randomUUID()]), /`policy` takes no --account/);
  assert.match(fault(["demand", "--text", "My own words."]), /`demand` takes no --text/);
  assert.match(fault(["suspend", "--text", "My own words."]), /`suspend` takes no --text/);
  assert.match(fault(["breach", "--text", "My own words."]), /`breach` takes no --text/);
  assert.match(fault(["policy", "--text", "My own words."]), /`policy` takes no --text/);
  assert.match(fault(["find", "--email", "reader@example.com"]), /`find` takes no --email/);
  assert.match(fault(["find", "--name", "Jane"]), /`find` takes no --name/);
  assert.match(fault(["suspend", "--reason"]), /--reason needs a value/);
  assert.match(fault(["suspend", "--reason", "--dry-run"]), /--reason needs a value/);
  assert.match(fault(["suspend", "--reason", "one", "--reason", "two"]), /--reason is given twice/);
  assert.match(fault(["suspend", "stray"]), /Unexpected: stray/);
  assert.deepEqual(parseArgs([]), { command: "help", options: {} });
  assert.deepEqual(parseArgs(["breach", "--account", "a", "--account", "b", "--dry-run"]).options, { account: ["a", "b"], "dry-run": true });
});

test("every call to Wrangler is one statement to the environment's database, as one argument", async () => {
  const w = world();
  const run = await w.cli(["suspend", "--env", "preview", "--yes", "--passkey", w.credential, "--reason", "it’s a test; with “quotes” and a 'tick'"]);
  assert.equal(run.fault, null, run.fault?.message);
  assert.ok(w.calls.length >= 6);
  for (const args of w.calls) {
    assert.deepEqual(args.slice(0, 7), ["d1", "execute", "DB", "--env", "preview", "--remote", "--json"]);
    assert.equal(args.length, 8);
    assert.match(args[7], /^--command=(SELECT|INSERT INTO notices|UPDATE accounts SET suspended|DELETE FROM notices) /);
    // One statement, in printable ASCII, with nothing a shell or a terminal could read as its own.
    assert.match(args[7], /^[\x20-\x7e]+$/);
    assert.doesNotMatch(args[7], /[;"\\`$]/);
    assert.doesNotMatch(args.join(" "), /--file|--local|--yes|secret|deploy|migrations/);
  }
  const forProduction = world();
  await forProduction.cli(["find", "--env", "production", "--account", forProduction.account]);
  assert.deepEqual(forProduction.calls[0].slice(0, 7), ["d1", "execute", "DB", "--env", "production", "--remote", "--json"]);
});

test("a write asks for “yes,” and anything else writes nothing", async () => {
  const w = world();
  const was = w.state();
  for (const answer of ["", "no", "y", "Yes please", "ja"]) {
    for (const argv of [["suspend", "--account", w.account, "--reason", "of a test"], ["demand", "--account", w.account, ...DEMAND], ["breach", "--every", ...BREACH], ["policy", ...POLICY]]) {
      const run = await w.cli([...argv, "--env", "preview"], { answers: [answer] });
      assert.equal(run.asked.length, 1, argv[0]);
      assert.match(run.asked[0], / on preview\?.* Type yes: $/);
      assert.match(run.fault?.message ?? "", /^Nothing was written\.$/);
    }
  }
  assert.deepEqual(w.state(), was);
  assert.ok(w.calls.every((args) => args[7].startsWith("--command=SELECT ")), "only reads reached Wrangler");
  // The question says how far the notice goes.
  assert.match((await w.cli(["breach", "--every", ...BREACH, "--env", "preview"])).asked[0], /Write this notice to EVERY account on preview\?/);
  assert.match((await w.cli(["suspend", "--account", w.account, "--reason", "of a test", "--env", "production"])).asked[0], /SUSPEND that account on production\?/);
});

test("“yes” (in any case) writes; a device then reads the notice, and is refused while suspended", async () => {
  const w = world();
  // A demand's notice, to the account found by its passkey's credential id.
  const demand = await w.cli(["demand", "--passkey", w.credential, ...DEMAND, "--env", "preview"], { answers: [" YES "] });
  assert.equal(demand.fault, null, demand.fault?.message);
  assert.match(demand.out, /Written, and read back: 1 notice\./);
  assert.match(demand.out, /Write this use down in LSC's private papers, with the notice's id\. Never in the repository\./);
  let read = await w.get("/account");
  assert.equal(read.body.notices.length, 1);
  assert.equal(read.body.notices[0].kind, "demand");
  assert.match(read.body.notices[0].text, /^On December 14, 2026, we received a subpoena from /);
  assert.match(demand.out, new RegExp(`reference ${read.body.notices[0].ref}`));
  assert.equal(read.body.suspended, null);

  // Found again by the reference a reader would send.
  const found = await w.cli(["find", "--ref", `Reference: ${read.body.notices[0].ref}.`, "--env", "preview"]);
  assert.match(found.out, new RegExp(`account {4}${w.account} {3}not suspended`));
  assert.match(found.out, /1 notice to it:/);
  assert.deepEqual(found.asked, [], "a read asks nothing");

  // Suspended, by Apple's account id.
  const suspend = await w.cli(["suspend", "--apple", "001234.abcdef0123456789.0042", "--reason", "it was sending thousands of requests a minute", "--close-on", "2027-01-14", "--env", "preview"], { answers: ["yes"] });
  assert.equal(suspend.fault, null, suspend.fault?.message);
  assert.match(suspend.out, /Suspended since \d{4}-\d{2}-\d{2}T[\d:.]+Z\. Notice [0-9a-f-]{36}, reference [0-9A-F]{4}-[0-9A-F]{4}\./);
  read = await w.get("/account");
  assert.match(read.body.suspended, /^\d{4}-/);
  assert.deepEqual(read.body.notices.map((notice) => notice.kind).sort(), ["demand", "suspended"]);
  const refused = await w.get("/devices");
  assert.deepEqual([refused.status, refused.body.error, refused.body.notice.kind], [403, "suspended", "suspended"]);
  assert.match(refused.body.notice.text, /If it is still suspended on January 14, 2027, we will close it and delete what our service holds for it\.$/);
  // Suspending again is refused, and a suspension's notice is not `remove`'s to take.
  assert.match((await w.cli(["suspend", "--account", w.account, "--reason", "of another", "--env", "preview", "--yes"])).fault.message, /suspended already/);
  assert.match((await w.cli(["remove", "--ref", refused.body.notice.ref, "--env", "preview", "--yes"])).fault.message, /run `lift`/);

  // Lifted, by the suspension's own reference.
  const lift = await w.cli(["lift", "--ref", refused.body.notice.ref, "--env", "preview"], { answers: ["yes"] });
  assert.equal(lift.fault, null, lift.fault?.message);
  assert.match(lift.out, /Lifted\. It had been suspended since /);
  read = await w.get("/account");
  assert.equal(read.body.suspended, null);
  assert.deepEqual(read.body.notices.map((notice) => notice.kind), ["demand"]);
  // The request that was refused `suspended` is answered as it would be for any session of an account with no notebook.
  const after = await w.get("/devices");
  assert.deepEqual([after.status, after.body.error], [403, "not_open"]);

  // Removed, by its id.
  const remove = await w.cli(["remove", "--notice", read.body.notices[0].id, "--env", "preview", "--yes"]);
  assert.equal(remove.fault, null, remove.fault?.message);
  assert.match(remove.out, /Removed: [0-9a-f-]{36} \(demand, to the account /);
  assert.deepEqual((await w.get("/account")).body.notices, []);
  assert.deepEqual(w.state(), { notices: 0, marks: 0, suspended: 0 });
});

test("a changed policy and a break-in go to every account, and `list` shows them with how many accounts were shown each", async () => {
  const w = world();
  assert.equal((await w.cli(["policy", ...POLICY, "--significant", "--env", "preview", "--yes"])).fault, null);
  assert.equal((await w.cli(["breach", "--every", ...BREACH, "--do", "You don’t need to do anything.", "--env", "preview", "--yes"])).fault, null);
  const read = await w.get("/account");
  assert.deepEqual(read.body.notices.map((notice) => [notice.kind, notice.ref, notice.significant, notice.effective]).sort(), [
    ["breach", null, false, null],
    ["policy", null, true, "2031-03-12"],
  ]);
  const res = await w.service.fetch(`${w.service.origin}/notices/shown`, {
    method: "POST",
    headers: { Authorization: `Bearer ${(await sessionOf(w)).token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ids: [read.body.notices[0].id] }),
  });
  assert.equal(res.status, 200);
  const list = await w.cli(["list", "--env", "preview"]);
  assert.match(list.out, /2 notices to every account:/);
  assert.match(list.out, /accounts shown it {2}1/);
  assert.match(list.out, /accounts shown it {2}0/);
  assert.match(list.out, /Our Privacy Policy changes on March 12, 2031\. We now say how long a notice is kept\. You can read the change now\./);
});

/** A second session for the world's account, with its token. */
async function sessionOf(w) {
  const token = b64url(randomBytes(32));
  const way = w.service.sql.prepare("SELECT id FROM ways WHERE account = ? AND kind = 'passkey'").get(w.account).id;
  w.service.sql
    .prepare("INSERT INTO sessions (token_hash, account, way, device, open_kid, created, expires) VALUES (?, ?, ?, NULL, 0, ?, ?)")
    .run(b64url(createHash("sha256").update(token).digest()), w.account, way, TIME, LATER);
  return { token };
}

test("when Wrangler fails, the script stops, says so, and runs nothing after", async () => {
  const w = world();
  w.fail();
  const run = await w.cli(["suspend", "--account", w.account, "--reason", "of a test", "--env", "preview", "--yes"]);
  assert.match(run.fault.message, /Wrangler could not run a statement: Not logged in\..*Nothing after this statement was run\./);
  assert.equal(w.calls.length, 1);
  assert.deepEqual(w.state(), { notices: 0, marks: 0, suspended: 0 });
  // An account that isn't there is said plainly, and nothing is written.
  w.fail(false);
  const none = await w.cli(["demand", "--account", randomUUID(), ...DEMAND, "--env", "preview", "--yes"]);
  assert.match(none.fault.message, /No account has that id\. An account is found by its own id, Apple's or Google's account id, or a passkey's credential id, and by nothing else\./);
  assert.deepEqual(w.state(), { notices: 0, marks: 0, suspended: 0 });
});

test("nothing it prints is a reader's: an account's id and whether it is suspended, and a notice's own fields", async () => {
  const w = world();
  await w.cli(["demand", "--account", w.account, ...DEMAND, "--env", "preview", "--yes"]);
  const found = await w.cli(["find", "--passkey", w.credential, "--env", "preview"]);
  // Not the ways in themselves, not a session, and nothing of a notebook.
  for (const never of [w.credential, "001234.abcdef0123456789.0042", "112233445566778899000", "token", "keyring", "passkey"]) {
    assert.ok(!found.out.includes(never), never);
  }
  assert.match(found.out, new RegExp(w.account));
});
