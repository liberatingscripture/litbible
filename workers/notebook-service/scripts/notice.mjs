// Writes, finds, and removes a notice from the service, and suspends an
// account or lifts a suspension (STUDY-DESK-ENCRYPTION.md, "The service's
// interface," "A notice from the service," "Who writes one"). BVJ runs this
// at their own terminal, or whoever acts for BVJ does; an assistant never
// runs it without --dry-run (README, "A notice from the service").
//
// THIS IS THE ONLY WRITER. No request writes, changes, or removes a notice,
// and none suspends an account. So what this script refuses, no notice can
// be: it checks a notice's form, makes its id, and fills the approved
// sentences from their parts (scripts/notice-lib.mjs has all three, and the
// header there says exactly which tables and columns are read and written).
//
//   node scripts/notice.mjs find    --env preview --account <id>
//   node scripts/notice.mjs find    --env preview --apple <Apple's account id>
//   node scripts/notice.mjs find    --env preview --ref 3F9A-27C1
//   node scripts/notice.mjs list    --env preview
//   node scripts/notice.mjs policy  --env preview --which privacy --effective 2027-03-12 --what "We now say how long a notice is kept."
//   node scripts/notice.mjs demand  --env preview --account <id> --form before --received 2026-12-14 --instrument subpoena
//                                   --issuer "the Superior Court of California, County of Alameda" --number "RG-2026-1234"
//                                   --what account --answer-by 2026-12-30
//   node scripts/notice.mjs breach  --env preview --every --learned 2026-12-14 --exposed "…" --done "…" --do "…"
//   node scripts/notice.mjs suspend --env preview --account <id> --reason "it was sending thousands of requests a minute"
//   node scripts/notice.mjs lift    --env preview --account <id>
//   node scripts/notice.mjs remove  --env preview --ref 3F9A-27C1
//
// Add --dry-run to any of them: it shows the notice and every statement that
// would run, asks nothing of any database, and calls nothing. `--help` has
// every option.
//
// What it does, for a use that writes:
//   1. Makes the words from their parts and checks the whole notice. A fault
//      stops here, before anything is asked of the database.
//   2. Finds the account, by its own id, Apple's or Google's account id, or a
//      passkey's credential id, and shows what it found.
//   3. Shows the notice and asks for "yes" (unless --yes).
//   4. Writes, one statement at a time through `wrangler d1 execute`, in an
//      order that is safe if it stops partway, and reads back what it wrote.
//
// Each use is written down in LSC's private papers with the notice's id, as
// the runbook asks for a legal demand, and never in this repository.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  KINDS,
  MAX_TEXT_CHARS,
  NoticeError,
  ZERO,
  describeAccount,
  findAccount,
  findByReference,
  findNotice,
  isId,
  lift,
  makeNotice,
  needWho,
  noticesToAll,
  referenceOf,
  removeNotice,
  suspend,
  writeNotice,
} from "./notice-lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACKAGE = path.resolve(HERE, "..");
const WRANGLER = path.join(PACKAGE, "node_modules", "wrangler", "bin", "wrangler.js");

const HELP = `Writes, finds, and removes a notice from the service. BVJ runs it; an assistant only with --dry-run.

  find     --account <id> | --apple <id> | --google <id> | --passkey <credential id> | --ref <reference>
           The account, whether it is suspended, and every notice to it.
  list     Every notice to every account, with how many accounts have been shown each.
  policy   --which privacy|terms|both  --effective <day>  --what "<one sentence>"
           [--at-once] [--significant] [--link /privacy/|/terms/]      To every account.
  demand   <who>  --form before|after  --received <day>  --instrument warrant|order|subpoena|letter
           --issuer "<the court or agency>"  --number "<its number>"  --what account|notebook|locked
           (--instrument letter is a national security letter)
           before: --answer-by <day>
           after:  --gave <day>  and why we couldn't tell first:
                   --why court --until <day>   a court forbade it until that day
                   --why law --until <day>     the law forbade it, with no court
                   --why at-once               it had to be answered at once
  breach   --every | --account <id> [--account <id> …]
           --learned <day>  --exposed "<a sentence>"  --done "<a sentence>"  [--do "<a sentence>"]
  suspend  <who>  --reason "<a few words, with no period>"  [--close-on <day>]
  lift     <who> | --ref <reference>
  remove   --notice <id> | --ref <reference>

  <who> is one of --account, --apple, --google, --passkey. A day is YYYY-MM-DD.
  Every use takes --env preview|production, and --dry-run, which shows what would run and calls nothing.
  A use that writes asks for "yes" first; --yes answers it.`;

const BOOLEANS = new Set(["dry-run", "every", "at-once", "significant", "yes", "help"]);
const WHO = ["account", "apple", "google", "passkey"];
const ALWAYS = ["env", "dry-run", "yes", "help"];
/** The options each use takes, beside the ones every use takes. */
const OPTIONS = Object.freeze({
  find: [...WHO, "ref"],
  list: [],
  policy: ["which", "effective", "what", "at-once", "significant", "link"],
  demand: [...WHO, "form", "received", "instrument", "issuer", "number", "what", "answer-by", "gave", "why", "until"],
  breach: [...WHO, "every", "learned", "exposed", "done", "do"],
  suspend: [...WHO, "reason", "close-on"],
  lift: [...WHO, "ref"],
  remove: ["notice", "ref"],
});

const fail = (message) => {
  throw new NoticeError(message);
};

/** A command line as { command, options }. `--account` may be given more than once; nothing else may. */
export function parseArgs(argv) {
  const [command, ...rest] = argv;
  if (command === undefined || command === "--help" || command === "help") return { command: "help", options: {} };
  if (!Object.hasOwn(OPTIONS, command)) fail(`Unknown use: ${command}. It is one of: ${Object.keys(OPTIONS).join(", ")}. Try --help.`);
  const allowed = new Set([...ALWAYS, ...OPTIONS[command]]);
  const options = { account: [] };
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (!arg.startsWith("--")) fail(`Unexpected: ${arg}. Text with spaces in it goes in quotes.`);
    const name = arg.slice(2);
    if (!allowed.has(name)) fail(`\`${command}\` takes no ${arg}. Try --help.`);
    if (BOOLEANS.has(name)) {
      options[name] = true;
      continue;
    }
    const value = rest[++i];
    if (value === undefined || value.startsWith("--")) fail(`${arg} needs a value.`);
    if (name === "account") options.account.push(value);
    else if (options[name] !== undefined) fail(`${arg} is given twice.`);
    else options[name] = value;
  }
  return { command, options };
}

/** The one account a use names, as findAccount takes it. */
function whoOf(options) {
  if (options.account.length > 1) fail("This takes one account.");
  const who = { account: options.account[0], apple: options.apple, google: options.google, passkey: options.passkey };
  needWho(who);
  return who;
}
const namesAnAccount = (options) => options.account.length > 0 || WHO.slice(1).some((name) => options[name] !== undefined);

/** The parts of a kind's sentence, from the options. */
function partsOf(kind, o) {
  if (kind === "policy") return { which: o.which, effective: o.effective, what: o.what, atOnce: o["at-once"] === true, significant: o.significant === true, link: o.link };
  if (kind === "demand") {
    return { form: o.form, received: o.received, instrument: o.instrument, issuer: o.issuer, number: o.number, what: o.what, answerBy: o["answer-by"], gave: o.gave, why: o.why, until: o.until };
  }
  if (kind === "breach") return { learned: o.learned, exposed: o.exposed, done: o.done, todo: o.do };
  return { reason: o.reason, closeOn: o["close-on"] };
}

/* ── Wrangler ───────────────────────────────────────────────────────────── */

/** Runs a command and collects what it prints. Resolves with { code, out }. */
function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: PACKAGE, stdio: ["ignore", "pipe", "inherit"], windowsHide: true });
    let out = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, out }));
  });
}

const realWrangler = (args) => {
  if (!existsSync(WRANGLER)) fail("Wrangler isn't installed here. Run `npm ci` in workers/notebook-service first.");
  return run(process.execPath, [WRANGLER, ...args]);
};

/** What Wrangler printed with --json: the JSON, wherever it sits in the output. */
function parseOutput(out) {
  try {
    return JSON.parse(out);
  } catch {
    const from = out.search(/[[{]/);
    const to = Math.max(out.lastIndexOf("]"), out.lastIndexOf("}"));
    if (from < 0 || to < from) return null;
    try {
      return JSON.parse(out.slice(from, to + 1));
    } catch {
      return null;
    }
  }
}

/**
 * The deployment's database, one statement at a time through Wrangler. A
 * statement is one argument, never a shell's line, and is ASCII by how
 * notice-lib.mjs writes it.
 */
function wranglerDb(env, wrangler) {
  const execute = async (statement) => {
    const { code, out } = await wrangler(["d1", "execute", "DB", "--env", env, "--remote", "--json", `--command=${statement}`]);
    const answered = parseOutput(out);
    if (code !== 0 || !Array.isArray(answered) || answered.length !== 1 || answered[0]?.success !== true) {
      const said = answered?.error?.text ?? answered?.error?.message ?? (typeof answered?.error === "string" ? answered.error : "");
      fail(`Wrangler could not run a statement${said ? `: ${said}` : "."} Is Wrangler signed in (npx wrangler login)? Nothing after this statement was run.`);
    }
    return answered[0].results ?? [];
  };
  return { dry: false, read: (statement) => execute(statement), write: async (statement) => void (await execute(statement)) };
}

/** A database that is asked nothing: it prints each statement and answers what the read assumed. */
function dryDb(say) {
  return {
    dry: true,
    read: async (statement, assumed) => (say(`  would read   ${statement}`), assumed),
    write: async (statement) => void say(`  would write  ${statement}`),
  };
}

/* ── Showing things ─────────────────────────────────────────────────────── */

function showNotice(say, notice) {
  const toOne = notice.account !== null;
  say(`  id         ${notice.id}`);
  if (toOne) say(`  reference  ${isId(notice.id) ? referenceOf(notice.id) : "(the first eight digits of its id)"}`);
  say(`  to         ${toOne ? `the account ${notice.account}` : "every account"}`);
  say(`  kind       ${notice.kind}`);
  say(`  link       ${notice.link === null ? "none" : `${notice.link}   (opens https://litbible.net${notice.link})`}`);
  if (notice.kind === "policy") {
    say(`  effective  ${notice.effective}`);
    say(`  significant  ${notice.significant === true || Number(notice.significant) === 1 ? "yes" : "no"}`);
  }
  if (notice.posted !== undefined) say(`  posted     ${notice.posted}`);
  if (notice.before != null) say(`  offered to accounts made before  ${notice.before}`);
  if (notice.shown !== undefined) say(`  shown      ${notice.shown ?? "not yet"}`);
  if (notice.marks !== undefined) say(`  accounts shown it  ${notice.marks}`);
  say(`  words (${notice.text.length} of ${MAX_TEXT_CHARS.toLocaleString("en-US")} characters):`);
  for (const paragraph of notice.text.split("\n")) say(`    ${paragraph}`);
}

const showAccount = (say, account) => say(`  account    ${account.id}   ${account.suspended === null ? "not suspended" : `SUSPENDED since ${account.suspended}`}`);

const PAPERS = "Write this use down in LSC's private papers, with the notice's id. Never in the repository.";

/* ── The command line ───────────────────────────────────────────────────── */

async function askAtTerminal(question) {
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return await terminal.question(question);
  } finally {
    terminal.close();
  }
}

/**
 * Runs one use. `wrangler(args)` resolves { code, out }; `say(line)` prints;
 * `ask(question)` resolves what was typed. A test gives its own three.
 */
export async function main(argv, { wrangler = realWrangler, say = (line = "") => process.stdout.write(`${line}\n`), ask = askAtTerminal } = {}) {
  const { command, options } = parseArgs(argv);
  if (command === "help" || options.help) return say(HELP);

  const dry = options["dry-run"] === true;
  if (options.env !== undefined && options.env !== "preview" && options.env !== "production") fail("--env is preview or production.");
  if (!dry && options.env === undefined) fail("Give --env preview (or --env production), or --dry-run.");
  const db = dry ? dryDb(say) : wranglerDb(options.env, wrangler);
  const where = dry ? "A DRY RUN: nothing is asked of any database, and nothing is written." : `On ${options.env}.`;
  const confirm = async (question) => {
    if (dry || options.yes) return;
    if ((await ask(`${question} Type yes: `)).trim().toLowerCase() !== "yes") fail("Nothing was written.");
  };

  if (command === "find") {
    say(where);
    if ((options.ref !== undefined) === namesAnAccount(options)) fail("Name an account (--account, --apple, --google, --passkey) or a notice's reference (--ref).");
    const account = options.ref !== undefined ? (await findByReference(db, options.ref)).account : await findAccount(db, whoOf(options));
    const found = await describeAccount(db, { account: account.id });
    showAccount(say, found.account);
    say(found.notices.length ? `  ${found.notices.length} notice${found.notices.length === 1 ? "" : "s"} to it:` : "  No notice to it.");
    for (const notice of found.notices) {
      say();
      showNotice(say, notice);
    }
    return;
  }

  if (command === "list") {
    say(where);
    const notices = await noticesToAll(db);
    say(notices.length ? `${notices.length} notice${notices.length === 1 ? "" : "s"} to every account:` : "No notice to every account.");
    for (const notice of notices) {
      say();
      showNotice(say, notice);
    }
    return;
  }

  if (KINDS.includes(command) && command !== "suspended") {
    const kind = command;
    const parts = partsOf(kind, options);
    let to;
    if (kind === "policy") to = "every";
    else if (kind === "breach") {
      if ((options.every === true) === namesAnAccount(options)) fail("A break-in's notice goes to every account (--every) or to the accounts it reached (--account, once for each).");
      to = options.every ? "every" : options.account.length ? options.account.map((account) => ({ account })) : [whoOf(options)];
      if (!options.every && options.account.length && WHO.slice(1).some((name) => options[name] !== undefined)) fail("Name the accounts one way: by --account, once for each.");
    } else to = [whoOf(options)];
    // The words first, so that a fault in them stops before anything is asked of the database.
    const draft = makeNotice(kind, parts, { account: to === "every" ? null : ZERO, id: ZERO });
    say(where);
    say(`The notice, to ${to === "every" ? "every account" : to.length === 1 ? "one account" : `${to.length} accounts`}:`);
    showNotice(say, { ...draft, id: "(made as it is written)", account: to === "every" ? null : "(found below)" });
    say();
    if (to !== "every") {
      const found = [];
      for (const who of to) found.push(await findAccount(db, who));
      for (const account of found) showAccount(say, account);
      to = found.map((account) => ({ account: account.id }));
    }
    await confirm(`Write this notice to ${to === "every" ? "EVERY account" : to.length === 1 ? "that account" : `those ${to.length} accounts`} on ${options.env}?`);
    const written = await writeNotice(db, kind, parts, to);
    say();
    say(dry ? "Nothing was written. A real run makes its own id." : `Written, and read back: ${written.length} notice${written.length === 1 ? "" : "s"}.`);
    for (const notice of written) say(`  ${notice.id}${notice.account === null ? "" : `   reference ${referenceOf(notice.id)}   account ${notice.account}`}   posted ${notice.posted}`);
    if (!dry) say(PAPERS);
    return;
  }

  if (command === "suspend") {
    const parts = partsOf("suspended", options);
    const who = whoOf(options);
    const draft = makeNotice("suspended", parts, { account: ZERO, id: ZERO });
    say(where);
    say("The notice:");
    showNotice(say, { ...draft, id: "(made as it is written)", account: "(found below)" });
    say();
    const account = await findAccount(db, who);
    showAccount(say, account);
    await confirm(`SUSPEND that account on ${options.env}? Every request from it but five will be refused, and nothing is deleted.`);
    const done = await suspend(db, { account: account.id }, parts);
    say();
    say(dry ? "Nothing was written. A real run makes its own id." : `Suspended since ${done.account.suspended}. Notice ${done.notice.id}, reference ${referenceOf(done.notice.id)}.`);
    if (!dry) say(PAPERS);
    return;
  }

  if (command === "lift") {
    say(where);
    if ((options.ref !== undefined) === namesAnAccount(options)) fail("Name the account (--account, --apple, --google, --passkey) or its notice's reference (--ref).");
    const account = options.ref !== undefined ? (await findByReference(db, options.ref)).account : await findAccount(db, whoOf(options));
    showAccount(say, account);
    await confirm(`Lift the suspension of that account on ${options.env}? Its notice is removed with it.`);
    const done = await lift(db, { account: account.id });
    say();
    say(dry ? "Nothing was written." : done.was === null ? "It was not marked suspended. Anything left of a suspension is cleared." : `Lifted. It had been suspended since ${done.was}.`);
    if (!dry) say(PAPERS);
    return;
  }

  // remove
  say(where);
  const target = await findNotice(db, { notice: options.notice, reference: options.ref });
  if (!dry) showNotice(say, target);
  await confirm(`Remove that notice on ${options.env}? Every record that an account was shown it goes with it.`);
  const removed = await removeNotice(db, { notice: target.id });
  say();
  say(dry ? "Nothing was written." : `Removed: ${removed.id} (${removed.kind}, to ${removed.account === null ? "every account" : `the account ${removed.account}`}).`);
  if (!dry) say(PAPERS);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    // A fault in what was asked is said plainly. Anything else is a fault here: its kind, and no more.
    process.stderr.write(`\n${error instanceof NoticeError ? error.message : `The script failed (${error?.name ?? "Error"}): ${error?.message ?? error}`}\n`);
    process.exit(1);
  });
}
