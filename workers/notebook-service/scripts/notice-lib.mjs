// What scripts/notice.mjs knows, with nothing of Node in it: a notice's
// form, the approved words of each kind, the statements that write, find,
// and remove one, and the steps of each use. It is apart from the command
// line so that the package's own suite can load it in workerd, and the
// root suite in Node, and write a notice exactly as BVJ's terminal does.
//
// THE SCRIPT IS THE ONLY WRITER of a notice and of an account's `suspended`
// (STUDY-DESK-ENCRYPTION.md, "A notice from the service," "Who writes one").
// No request writes either. So every check of a notice's form is here, and
// the service trusts what it reads.
//
// WHAT IT READS AND WRITES: the tables `notices` and `notice_marks`; an
// account's `id` and `suspended`, and no other column of `accounts`; and, to
// find an account, `ways`. NOTHING ELSE: no record, device, holder, keyring,
// or session. test/notice-script.test.js holds every statement here to that.
// The rule that no request, script, or tool returns a reader's key or notes
// to a person is untouched: this returns an account's id and a notice's own
// fields.
//
// HOW A VALUE REACHES THE DATABASE. Wrangler runs SQL as text, with no bound
// values, so each value is written into the statement. A value made only of
// letters, digits, and a few plain marks goes in quotes; anything else (a
// notice's words, with their apostrophes, curly quotes, and line feeds) goes
// as the hexadecimal of its UTF-8 bytes, CAST(X'…' AS TEXT), which no
// terminal, shell, or parser can misread. Each statement is one line.
//
// EACH USE IS ONE STATEMENT AT A TIME, in an order that is safe if it stops
// partway, and is read back afterward. Suspending writes the notice first
// (which no device is listed until the account is marked) and then the mark;
// lifting clears the mark first and then removes the notice.

/** A fault in what was asked for. Its message is written for the person at the terminal. */
export class NoticeError extends Error {
  constructor(message) {
    super(message);
    this.name = "NoticeError";
  }
}
const fail = (message) => {
  throw new NoticeError(message);
};

export const KINDS = Object.freeze(["policy", "demand", "suspended", "breach"]);
/** A notice's words: 1 to this many characters (UTF-16 code units, as everywhere in the interface). */
export const MAX_TEXT_CHARS = 1000;
/** A notice's link: 1 to this many characters. */
export const MAX_LINK_CHARS = 200;
/** How many accounts one statement writes a notice to. A statement is an argument on a command line, which Windows caps at 32,767 characters. */
export const ACCOUNTS_PER_STATEMENT = 100;

/* ── The form of each value ─────────────────────────────────────────────── */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const LINK = /^\/[A-Za-z0-9/\-_.#]*$/;
// Every control character but the line feed.
const CONTROLS_BUT_LF = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/;
const ANY_CONTROL = /[\u0000-\u001f\u007f-\u009f]/;
const LONE_SURROGATE = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/;
// A provider's id for an account: Apple's is digits, letters, and periods; Google's is digits.
const SUBJECT = /^[A-Za-z0-9._-]{1,255}$/;
const BASE64URL = /^[A-Za-z0-9_-]{1,1364}$/;
const REFERENCE = /^([0-9a-f]{4})-?([0-9a-f]{4})$/;

export const isId = (value) => typeof value === "string" && UUID.test(value);

/** An id the service keeps: a UUID in lower case, with its hyphens. */
export function needId(value, what = "an id") {
  return isId(value) ? value : fail(`${what} must be a UUID in lower case, such as 3f9a27c1-0000-4000-8000-000000000000.`);
}

/** A day as YYYY-MM-DD, and a real one. */
export function needDay(value, what = "a date") {
  const match = typeof value === "string" ? DAY.exec(value) : null;
  if (!match) return fail(`${what} must be a day written as YYYY-MM-DD, such as 2027-03-12.`);
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const real = new Date(Date.UTC(year, month - 1, day));
  if (real.getUTCFullYear() !== year || real.getUTCMonth() !== month - 1 || real.getUTCDate() !== day) {
    return fail(`${what}: ${value} is not a day on the calendar.`);
  }
  return value;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** A day as a sentence says it: December 14, 2026. */
export function longDate(day, what) {
  const [, year, month, date] = DAY.exec(needDay(day, what));
  return `${MONTHS[Number(month) - 1]} ${Number(date)}, ${year}`;
}

/**
 * A notice's link: null, or a path on litbible.net. 1 to 200 characters, the
 * first a `/`, of ASCII letters, digits, and `/`, `-`, `_`, `.`, and `#`.
 * A client opens https://litbible.net followed by it, so no other site can be
 * named. `//` is refused as well: a client that resolved the link as a
 * reference, where it should only append it, would read `//host` as a site.
 */
export function needLink(value) {
  if (value === null) return null;
  if (typeof value !== "string" || value.length < 1 || value.length > MAX_LINK_CHARS || !LINK.test(value)) {
    return fail("A link must be a path on litbible.net: 1 to 200 characters, the first a /, of letters, digits, and / - _ . #.");
  }
  if (value.includes("//")) return fail("A link can't have // in it.");
  return value;
}

/**
 * A notice's words: 1 to 1,000 characters of plain text. A line feed begins
 * a new paragraph; there is no other control character and no markup, so no
 * `<` or `>`. No paragraph is empty or begins or ends with a space.
 */
export function needText(value) {
  if (typeof value !== "string" || value.length < 1) return fail("A notice needs words.");
  if (value.length > MAX_TEXT_CHARS) {
    return fail(`A notice's words are at most ${MAX_TEXT_CHARS} characters, and these are ${value.length}. Shorten what you wrote.`);
  }
  if (LONE_SURROGATE.test(value)) return fail("A notice's words hold half of a character (a lone surrogate).");
  if (CONTROLS_BUT_LF.test(value)) return fail("A notice's words can't hold a control character other than a line feed (a tab, a carriage return).");
  if (/[<>]/.test(value)) return fail("A notice's words are plain text, with no markup: no < or >.");
  for (const paragraph of value.split("\n")) {
    if (paragraph === "" || paragraph !== paragraph.trim()) return fail("A paragraph of a notice can't be empty, or begin or end with a space.");
  }
  return value;
}

/** A notice's reference, as its reader sees it: the first eight hexadecimal digits of its id, in capitals, as 3F9A-27C1. */
export const referenceOf = (id) => `${id.slice(0, 4)}-${id.slice(4, 8)}`.toUpperCase();

/** A reference as a reader wrote it (3F9A-27C1, 3f9a27c1, "Reference: 3F9A-27C1.") to the eight digits an id begins with. */
export function needReference(value) {
  const cleaned = String(value ?? "")
    .trim()
    .replace(/^reference:?\s*/i, "")
    .replace(/\.$/, "")
    .toLowerCase();
  const match = REFERENCE.exec(cleaned);
  return match ? match[1] + match[2] : fail("A reference is eight letters and digits, as a notice shows it: 3F9A-27C1.");
}

/**
 * A whole notice, checked by the table in the spec ("What a notice is"), and
 * by what each kind is written to. Returns it with nothing else in it.
 *
 *   policy     to every account; `effective` a day; `significant` true or false
 *   demand     to one account
 *   suspended  to one account
 *   breach     to every account, or to one
 *
 * `posted` and the time before which an account must have been made aren't
 * here: the database's own clock sets both as the notice is written.
 */
export function checkNotice(notice) {
  const { id, account, kind, text, link, effective, significant } = notice;
  needId(id, "A notice's id");
  if (!KINDS.includes(kind)) fail(`A notice's kind is one of: ${KINDS.join(", ")}.`);
  if (account !== null) needId(account, "The account");
  if (kind === "policy" && account !== null) fail("A changed policy's notice goes to every account.");
  if ((kind === "demand" || kind === "suspended") && account === null) fail(`A ${kind} notice goes to one account.`);
  if (kind === "policy") {
    needDay(effective, "The day the change takes effect");
    if (typeof significant !== "boolean") fail("`significant` is true or false.");
  } else {
    if (effective !== null) fail("Only a changed policy's notice has a day it takes effect.");
    if (significant !== false) fail("Only a changed policy's notice can be significant.");
  }
  return { id, account, kind, text: needText(text), link: needLink(link), effective, significant };
}

/* ── The words of each kind ("The words of each") ───────────────────────── */
//
// BVJ took each sentence as written on 2026-12-14. The script fills the
// parts and writes nothing else, so that no one composes these under a
// deadline. A change to a sentence here is BVJ's to make, and is a change to
// the spec in the same pull request.

/** One part of a sentence: plain text on one line, 1 to `max` characters. */
function needPart(value, what, max) {
  if (typeof value !== "string" || value.trim() === "") return fail(`${what} is missing.`);
  if (value !== value.trim()) return fail(`${what} can't begin or end with a space.`);
  if (value.length > max) return fail(`${what} is at most ${max} characters.`);
  if (ANY_CONTROL.test(value)) return fail(`${what} is one line, with no line feed or other control character.`);
  return value;
}

/** A whole sentence that BVJ writes: it ends as a sentence does. */
function needSentence(value, what) {
  const sentence = needPart(value, what, 400);
  return /[.?!][”’)]?$/.test(sentence) ? sentence : fail(`${what} must be a whole sentence, ending in a period.`);
}

/** A few words that finish a sentence the script ends: no period of their own. */
function needPhrase(value, what, max) {
  const phrase = needPart(value, what, max);
  return /[.?!]$/.test(phrase) ? fail(`${what} finishes a sentence that already ends in a period: leave its own off.`) : phrase;
}

const pick = (value, choices, what) =>
  Object.hasOwn(choices, value ?? "") ? choices[value] : fail(`${what} is one of: ${Object.keys(choices).join(", ")}.`);

/**
 * What a demand is, by its own name. The fourth is BVJ's of 2026-12-15 (the spec's "Still open,"
 * 154): the FBI's request in a national security case, which other organizations name apart
 * from a subpoena.
 */
const INSTRUMENTS = Object.freeze({
  warrant: "a search warrant",
  order: "a court order",
  subpoena: "a subpoena",
  letter: "a national security letter",
});
/**
 * What a demand asks for. “Notebook” takes its capital in a notice's words (BVJ, 2026-12-16, at
 * BDR's request): a client shows `text` as it comes, and each writes “Notebook” around it.
 */
const DEMANDED = Object.freeze({
  account: "details about your account",
  notebook: "what is in your Notebook",
  locked: "your Notebook’s locked records, which we cannot open while end-to-end encryption is on",
});
/** Who forbade telling first, in a notice written afterward: each is followed by "forbade it until [date]." */
const FORBADE = Object.freeze({ court: "a court", law: "the law" });
const pickOwn = (value, choices) => (typeof value === "string" && Object.hasOwn(choices, value) ? choices[value] : null);

/**
 * A legal demand's notice, to one account.
 *
 *   form: "before"   before anything is handed over: needs `answerBy`
 *   form: "after"    afterward, where we couldn't tell first: needs `gave`,
 *                    and `why`: "court" (a court forbade it, with `until`),
 *                    "law" (the law forbade it with no court, with `until`),
 *                    or "at-once" (it had to be answered at once)
 *
 * The three reasons are BVJ's words (the third, 2026-12-15; the spec's "Still
 * open," 154). A notice says which of them is true: "court" for a court's
 * order of silence, "law" only where the silence was the law's own.
 *
 * `received`, `answerBy`, `gave`, `until` are days; `instrument` is warrant,
 * order, subpoena, or letter (a national security letter); `issuer` the
 * court or agency; `number` the demand's own; `what` is account, notebook,
 * or locked.
 */
export function demandWords(parts) {
  const instrument = pick(parts.instrument, INSTRUMENTS, "--instrument");
  const issuer = needPhrase(parts.issuer, "The court or agency that issued it (--issuer)", 200);
  const number = needPhrase(parts.number, "The demand's number (--number)", 100);
  const what = pick(parts.what, DEMANDED, "--what");
  const received = longDate(parts.received, "The day it was received (--received)");
  const tail = "If you write to us about this, include the reference below.";
  if (parts.form === "before") {
    for (const name of ["gave", "why", "until"]) if (parts[name] != null) fail(`--${name} belongs to a notice written afterward (--form after).`);
    const answerBy = longDate(parts.answerBy, "The day we have to answer by (--answer-by)");
    return (
      `On ${received}, we received ${instrument} from ${issuer}, number ${number}, that requires us to give ${what}. ` +
      `We have to answer by ${answerBy}, and we have given nothing yet. ` +
      `If you want to oppose it, you may want a lawyer’s help before that date. ${tail}`
    );
  }
  if (parts.form === "after") {
    if (parts.answerBy != null) fail("--answer-by belongs to a notice written before anything is handed over (--form before).");
    const gave = longDate(parts.gave, "The day we gave it (--gave)");
    const forbade = pickOwn(parts.why, FORBADE);
    let why;
    if (forbade) why = `${forbade} forbade it until ${longDate(parts.until, "The day until which telling was forbidden (--until)")}`;
    else if (parts.why === "at-once") {
      if (parts.until != null) fail("--until belongs with --why court or --why law.");
      why = "it had to be answered at once";
    } else fail("--why is one of: court, law, at-once.");
    return (
      `On ${received}, ${instrument} from ${issuer}, number ${number}, required us to give ${what}. ` +
      `We gave it on ${gave}. We could not tell you first because ${why}. ${tail}`
    );
  }
  return fail("--form is one of: before, after.");
}

/** A suspended account's notice: `reason` in a few words, and `closeOn`, the day it will be closed if it is to be. */
export function suspendedWords(parts) {
  const reason = needPhrase(parts.reason, "The reason (--reason)", 200);
  const closing =
    parts.closeOn == null
      ? ""
      : ` If it is still suspended on ${longDate(parts.closeOn, "The day it will be closed (--close-on)")}, we will close it and delete what our service holds for it.`;
  return (
    `We have suspended this account because ${reason}. Syncing has stopped. ` +
    "Your Notebook is still on each of your devices, and you can still delete your account. " +
    `If you think we got it wrong, write to us and include the reference below, and we will look again.${closing}`
  );
}

/** A break-in's notice: the day we learned, and three sentences of BVJ's (the third may be left out). */
export function breachWords(parts) {
  const learned = longDate(parts.learned, "The day we learned of it (--learned)");
  const exposed = needSentence(parts.exposed, "What may have been exposed, and whose (--exposed)");
  const done = needSentence(parts.done, "What we have done (--done)");
  const todo = parts.todo == null ? "" : `${needSentence(parts.todo, "What a reader should do (--do)")} `;
  return (
    `On ${learned}, we learned that someone got into the LIT Bible account service without permission. ` +
    `${exposed} ${done} ${todo}The top of our privacy policy says what we know, and we will add to it as we learn more.`
  );
}

const POLICIES = Object.freeze({
  privacy: { name: "Privacy Policy", changes: "changes", link: "/privacy/" },
  terms: { name: "Terms of Use", changes: "change", link: "/terms/" },
  both: { name: "Privacy Policy and Terms of Use", changes: "change", link: null },
});

/** A changed policy's notice: `which` is privacy, terms, or both; `effective` the day; `what` one sentence; `atOnce` for a change already in effect. */
export function policyWords(parts) {
  const policy = pick(parts.which, POLICIES, "--which");
  const day = longDate(parts.effective, "The day the change takes effect (--effective)");
  const what = needSentence(parts.what, "What changes, in a sentence (--what)");
  return parts.atOnce
    ? `Our ${policy.name} changed on ${day}. ${what} You can read it now.`
    : `Our ${policy.name} ${policy.changes} on ${day}. ${what} You can read the change now.`;
}

/** The link of each kind. A policy's is the page that changed; where both did, `link` says which to open. */
function linkFor(kind, parts) {
  if (kind === "demand") return "/privacy/#privacy-legal";
  if (kind === "suspended") return "/contact/";
  if (kind === "breach") return "/privacy/";
  const own = pick(parts.which, POLICIES, "--which").link;
  const link = parts.link ?? own;
  if (link !== "/privacy/" && link !== "/terms/") return fail("A changed policy's link is /privacy/ or /terms/: say which with --link.");
  if (own !== null && link !== own) return fail(`That policy's page is ${own}.`);
  return link;
}

const WORDS = Object.freeze({ demand: demandWords, suspended: suspendedWords, breach: breachWords, policy: policyWords });

/**
 * A notice of `kind`, from its parts, to `account` (an id, or null for every
 * account), checked whole. `id` is made here unless one is given.
 */
export function makeNotice(kind, parts, { account = null, id = crypto.randomUUID() } = {}) {
  if (!KINDS.includes(kind)) fail(`A notice's kind is one of: ${KINDS.join(", ")}.`);
  return checkNotice({
    id,
    account,
    kind,
    text: WORDS[kind](parts),
    link: linkFor(kind, parts),
    effective: kind === "policy" ? parts.effective : null,
    significant: kind === "policy" ? parts.significant === true : false,
  });
}

/* ── Statements ─────────────────────────────────────────────────────────── */

const PLAIN = /^[A-Za-z0-9 _.:/#,()-]*$/;

/** A value as SQL text: NULL, 1 or 0, a quoted plain value, or the hexadecimal of its UTF-8 bytes. */
export function literal(value) {
  if (value === null) return "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (typeof value !== "string" || LONE_SURROGATE.test(value)) return fail("Only text, true, false, and nothing can be written.");
  if (PLAIN.test(value)) return `'${value}'`;
  let hex = "";
  for (const byte of new TextEncoder().encode(value)) hex += byte.toString(16).padStart(2, "0");
  return `CAST(X'${hex}' AS TEXT)`;
}

/** The database's own clock, in the service's form: 2026-12-14T18:35:09.978Z. The same value throughout one statement. */
const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

const NOTICE_COLUMNS = "id, account, kind, text, link, posted, effective, significant, before, shown";

/** How an account is named: its own id, Apple's or Google's account id, or a passkey's credential id. Exactly one. */
export function needWho(who) {
  const given = ["account", "apple", "google", "passkey"].filter((name) => who?.[name] != null);
  if (given.length !== 1) return fail("Name one account: --account, --apple, --google, or --passkey.");
  const [by] = given;
  const value = String(who[by]);
  if (by === "account") return { by, value: needId(value, "--account") };
  if (by === "passkey") {
    // A credential id is kept as base64url; one written as base64 is the same bytes.
    const credential = value.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return BASE64URL.test(credential) ? { by, value: credential } : fail("--passkey takes a passkey's credential id, in base64url.");
  }
  return SUBJECT.test(value) ? { by, value } : fail(`--${by} takes the account id ${by === "apple" ? "Apple" : "Google"} gives us for a reader: letters, digits, and periods.`);
}

export const sql = Object.freeze({
  /** The account a person named: its id, and whether it is suspended. */
  findAccount(who) {
    const { by, value } = needWho(who);
    if (by === "account") return `SELECT id, suspended FROM accounts WHERE id = ${literal(value)}`;
    // Only a passkey with a public key signs anyone in (the preview lists made-up ones without).
    const real = by === "passkey" ? " AND w.public IS NOT NULL" : "";
    return `SELECT a.id AS id, a.suspended AS suspended FROM ways w JOIN accounts a ON a.id = w.account WHERE w.kind = ${literal(by)} AND w.subject = ${literal(value)}${real}`;
  },
  /** The notices to one account that a reference names. */
  findByReference: (digits) =>
    `SELECT ${NOTICE_COLUMNS} FROM notices WHERE account IS NOT NULL AND substr(id, 1, 8) = ${literal(digits)} ORDER BY posted, id`,
  /** A notice by its id. */
  findNotice: (id) => `SELECT ${NOTICE_COLUMNS} FROM notices WHERE id = ${literal(needId(id, "--notice"))}`,
  /** Every notice to one account, oldest first. */
  noticesOf: (account) => `SELECT ${NOTICE_COLUMNS} FROM notices WHERE account = ${literal(needId(account))} ORDER BY posted, id`,
  /** Every notice to every account, oldest first, with how many accounts have been shown each. */
  noticesToAll: () =>
    `SELECT ${NOTICE_COLUMNS}, (SELECT COUNT(*) FROM notice_marks m WHERE m.notice = notices.id) AS marks FROM notices WHERE account IS NULL ORDER BY posted, id`,
  /** How many notices to one account already show this reference. */
  referenceTaken: (id) => `SELECT COUNT(*) AS n FROM notices WHERE account IS NOT NULL AND substr(id, 1, 8) = ${literal(id.slice(0, 8))}`,
  /**
   * Writes one notice's words to each of `targets`, [{ id, account }], in one
   * statement: all of them, or none. `posted` is the database's clock. The
   * time before which an account must have been made is `posted`, and for a
   * changed policy the start of its effective day (UTC) where that is later.
   */
  insert(notice, targets) {
    if (targets.length < 1 || targets.length > ACCOUNTS_PER_STATEMENT) fail(`One statement writes to 1 to ${ACCOUNTS_PER_STATEMENT} accounts.`);
    const rows = targets.map((target) => {
      const checked = checkNotice({ ...notice, id: target.id, account: target.account });
      return `(${literal(checked.id)}, ${literal(checked.account)})`;
    });
    const every = notice.account === null && targets.every((target) => target.account === null);
    if (!every && targets.some((target) => target.account === null)) fail("A notice goes to every account or to named ones, not both at once.");
    const before = !every ? "NULL" : notice.kind === "policy" ? `MAX(${literal(`${notice.effective}T00:00:00.000Z`)}, ${NOW})` : NOW;
    return (
      `INSERT INTO notices (${NOTICE_COLUMNS}) ` +
      `SELECT v.column1, v.column2, ${literal(notice.kind)}, ${literal(notice.text)}, ${literal(notice.link)}, ${NOW}, ` +
      `${literal(notice.effective)}, ${literal(notice.significant)}, ${before}, NULL ` +
      `FROM (VALUES ${rows.join(", ")}) AS v`
    );
  },
  /** Notices by their ids, to read back what was written. */
  readBack: (ids) => `SELECT ${NOTICE_COLUMNS} FROM notices WHERE id IN (${ids.map((id) => literal(needId(id))).join(", ")}) ORDER BY posted, id`,
  /**
   * Marks the account suspended, from the moment its `suspended` notice was
   * written. An account has one such notice at most (the database's own
   * rule), and one that has none is left unmarked: the time read is nothing.
   */
  suspendMark: (account) =>
    `UPDATE accounts SET suspended = (SELECT posted FROM notices WHERE account = ${literal(needId(account))} AND kind = 'suspended') ` +
    `WHERE id = ${literal(account)}`,
  /** Clears the account's mark. */
  liftMark: (account) => `UPDATE accounts SET suspended = NULL WHERE id = ${literal(needId(account))}`,
  /** Removes the account's `suspended` notice. */
  removeSuspendedNotice: (account) => `DELETE FROM notices WHERE account = ${literal(needId(account))} AND kind = 'suspended'`,
  /** Removes a notice, and with it (the database's own rule) every mark that an account was shown it. */
  remove: (id) => `DELETE FROM notices WHERE id = ${literal(needId(id))}`,
});

/* ── The steps of each use ──────────────────────────────────────────────── */
//
// Each takes `db`, which runs one statement at a time:
//
//   db.read(statement, assumed)   → the rows it answers
//   db.write(statement)           → nothing
//
// The command line's `db` hands each statement to Wrangler; a test's hands it
// to a local database. `assumed` is what a read is taken to answer in a dry
// run, where nothing is asked of any database: a dry `db` prints the
// statement and returns it.

/** The id that stands in, in a dry run, for an account or a notice only the database could name. */
export const ZERO = "00000000-0000-0000-0000-000000000000";

const one = (rows, none, several) => {
  if (rows.length === 0) return fail(none);
  if (rows.length > 1) return fail(several);
  return rows[0];
};

/** The account a person named: { id, suspended }. Nothing found is said plainly: a name or an email address finds nothing. */
export async function findAccount(db, who) {
  const named = needWho(who);
  const assumed = [{ id: named.by === "account" ? named.value : ZERO, suspended: null }];
  const rows = await db.read(sql.findAccount(who), assumed);
  return one(
    rows,
    "No account has that id. An account is found by its own id, Apple's or Google's account id, or a passkey's credential id, and by nothing else.",
    "More than one account answers to that id, which only the preview's made-up passkeys can do. Name the account by its own id.",
  );
}

/** The notice a reference names, and with it its account: { notice, account }. */
export async function findByReference(db, reference) {
  const digits = needReference(reference);
  // In a dry run the notice is taken to be there, with an id that begins as the reference does.
  const assumed = [{ id: `${digits}-0000-4000-8000-000000000000`, account: ZERO, kind: "(as the database has it)" }];
  const rows = await db.read(sql.findByReference(digits), assumed);
  const notice = one(
    rows,
    "No notice to one account has that reference. It may have been removed, or deleted 90 days after it was shown.",
    "More than one notice has that reference. Run `find --account` for each account to tell them apart.",
  );
  return { notice, account: await findAccount(db, { account: notice.account }) };
}

/** An account and every notice to it. */
export async function describeAccount(db, who) {
  const account = await findAccount(db, who);
  return { account, notices: await db.read(sql.noticesOf(account.id), []) };
}

/** Every notice to every account. */
export const noticesToAll = (db) => db.read(sql.noticesToAll(), []);

/** An id whose reference no other notice to one account shows. */
async function freshId(db, newId) {
  for (let tries = 0; tries < 10; tries++) {
    const id = newId();
    const [{ n }] = await db.read(sql.referenceTaken(id), [{ n: 0 }]);
    if (Number(n) === 0) return id;
  }
  return fail("Ten ids in a row had a reference that is taken. Run it again.");
}

/** Reads back what was written and holds it to what was meant. Returns the rows as the database has them. */
async function readBack(db, notice, targets) {
  const assumed = targets.map((target) => ({ ...notice, ...target, significant: notice.significant ? 1 : 0, posted: "(the database's clock)", before: null, shown: null }));
  const rows = await db.read(sql.readBack(targets.map((target) => target.id)), assumed);
  for (const target of targets) {
    const row = rows.find((candidate) => candidate.id === target.id);
    const same =
      row &&
      row.account === target.account &&
      row.kind === notice.kind &&
      row.text === notice.text &&
      row.link === notice.link &&
      row.effective === notice.effective &&
      Number(row.significant) === (notice.significant ? 1 : 0);
    if (!same) fail(`The notice ${target.id} was not written as meant. Run \`find\` to see what the database holds, and \`remove\` it if it is wrong.`);
  }
  return rows;
}

/**
 * Writes a notice of `kind` from its parts: to every account (`to: "every"`),
 * or to each account in `to` (a list of people's names for accounts, as
 * findAccount takes them). Returns the notices as the database has them.
 * `suspended` is not written here: suspend() writes it with the mark.
 */
export async function writeNotice(db, kind, parts, to, { newId = () => crypto.randomUUID() } = {}) {
  if (kind === "suspended") fail("A suspension's notice is written by `suspend`, with the account's mark.");
  const every = to === "every";
  if (!every && (!Array.isArray(to) || to.length < 1)) fail("Say who the notice is for: one account, or every account.");
  if (kind === "policy" && !every) fail("A changed policy's notice goes to every account.");
  if (kind === "demand" && (every || to.length !== 1)) fail("A legal demand's notice goes to one account.");
  // The words are made and checked before anything is asked of the database.
  const draft = makeNotice(kind, parts, { account: every ? null : ZERO, id: ZERO });

  const targets = [];
  if (every) targets.push({ id: newId(), account: null });
  else {
    const accounts = [];
    for (const who of to) accounts.push((await findAccount(db, who)).id);
    // (In a dry run an account found through Apple, Google, or a passkey has a stand-in id.)
    if (!db.dry && new Set(accounts).size !== accounts.length) fail("One account is named twice.");
    for (const account of accounts) targets.push({ id: await freshId(db, newId), account });
  }
  const notice = { ...draft, account: every ? null : targets[0].account, id: targets[0].id };
  const written = [];
  for (let at = 0; at < targets.length; at += ACCOUNTS_PER_STATEMENT) {
    const some = targets.slice(at, at + ACCOUNTS_PER_STATEMENT);
    await db.write(sql.insert(notice, some));
    written.push(...(await readBack(db, notice, some)));
  }
  return written;
}

/**
 * Suspends an account: its `suspended` notice, then its mark, each read
 * back. An account that is suspended already, or has a notice left from a
 * suspension that stopped partway, is refused: lift it first.
 */
export async function suspend(db, who, parts, { newId = () => crypto.randomUUID() } = {}) {
  // The words first: nothing is read or written for a reason that can't be said.
  const draft = makeNotice("suspended", parts, { account: ZERO, id: ZERO });
  const account = await findAccount(db, who);
  const held = await db.read(sql.noticesOf(account.id), []);
  if (account.suspended !== null || held.some((row) => row.kind === "suspended")) {
    fail("That account is suspended already, or has a notice left from a suspension that stopped partway. Run `lift` first, then suspend it again.");
  }
  const notice = { ...draft, account: account.id, id: await freshId(db, newId) };
  const target = { id: notice.id, account: account.id };
  await db.write(sql.insert(notice, [target]));
  const [written] = await readBack(db, notice, [target]);
  await db.write(sql.suspendMark(account.id));
  const [after] = await db.read(sql.findAccount({ account: account.id }), [{ id: account.id, suspended: written.posted }]);
  if (!after || after.suspended === null) {
    fail("The notice was written and the account is NOT marked suspended, so no device is told anything yet. Run `lift` to clear it, then suspend it again.");
  }
  return { account: after, notice: written };
}

/** Lifts a suspension: the mark, then the notice. Safe to run on an account left halfway. */
export async function lift(db, who) {
  const account = await findAccount(db, who);
  await db.write(sql.liftMark(account.id));
  await db.write(sql.removeSuspendedNotice(account.id));
  const [after] = await db.read(sql.findAccount({ account: account.id }), [{ id: account.id, suspended: null }]);
  const left = await db.read(sql.noticesOf(account.id), []);
  if (!after || after.suspended !== null || left.some((row) => row.kind === "suspended")) {
    fail("The suspension was not lifted whole. Run `find` to see what the database holds, and `lift` again.");
  }
  return { account: after, was: account.suspended };
}

/** The notice a person named, by its id or by its reference. */
export async function findNotice(db, { notice, reference }) {
  if ((notice == null) === (reference == null)) fail("Name the notice: --notice and its id, or --ref and its reference.");
  if (reference != null) return (await findByReference(db, reference)).notice;
  const assumed = [{ id: notice, account: null, kind: "(as the database has it)" }];
  return one(await db.read(sql.findNotice(notice), assumed), "No notice has that id.", "");
}

/** Removes a notice, named by its id or by its reference. A suspension's notice goes with `lift`, never here. */
export async function removeNotice(db, named) {
  const found = await findNotice(db, named);
  if (found.kind === "suspended") fail("That is a suspension's notice. It goes when the suspension is lifted: run `lift`.");
  await db.write(sql.remove(found.id));
  const left = await db.read(sql.findNotice(found.id), []);
  if (left.length) fail("The notice is still there. Run it again.");
  return found;
}
