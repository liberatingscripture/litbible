// A notice from the service: what LIT Bible can put on a reader's devices
// (STUDY-DESK-ENCRYPTION.md, "The service's interface": "A notice from the
// service"). An account keeps no name and no email address, so this is the
// one way to tell a reader that the Terms or the privacy policy change, that
// a court or a government has demanded their account's information, that
// their account is suspended, or that someone got into the service.
//
// NOTHING HERE WRITES A NOTICE, and nothing in src/ does. No request writes,
// changes, or removes one, and none suspends an account: there is no request
// for an administrator and no secret for one. A notice is written by
// scripts/notice.mjs, which BVJ runs at their own terminal and which checks
// its form first, so every notice this file reads has passed those checks.
// What a request can do is read the list (GET /account) and set one mark
// (POST /notices/shown, in src/account.js).
//
// WHICH NOTICES A SESSION IS LISTED, as of a moment:
//
//   - each notice to its account, and each notice to every account that its
//     account is old enough to be offered (the account was made before the
//     notice's `before`);
//   - that hasn't been marked shown, or was marked less than NOTICE_DAYS ago;
//   - a `demand` notice only where the session is open, or the account has no
//     notebook (there no session can be open). A session that is signed in
//     and no more may be a stolen sign-in, and with "End-to-end encryption"
//     on it reads nothing else of the reader's;
//   - a `suspended` notice for as long as the account is suspended, whatever
//     its mark, and never otherwise.
//
// A notice's words are LIT Bible's own and name no person, and still none of
// this reaches a log: not an id, not a word of the text, not the account.

import { after } from "./http.js";

/** How long a notice stays listed after it is marked shown, and how long a notice to one account is kept after that. */
export const NOTICE_DAYS = 90;
const NOTICE_MS = NOTICE_DAYS * 24 * 60 * 60 * 1000;

/** How many ids one POST /notices/shown may carry. */
export const MAX_SHOWN_IDS = 20;

/** The time before which a mark is too old for its notice to be listed, as of `time`. */
export const listedSince = (time) => after(time, -NOTICE_MS);

/** A notice's reference: the first eight hexadecimal digits of its id, in capitals, as 3F9A-27C1. */
export const referenceOf = (id) => `${id.slice(0, 4)}-${id.slice(4, 8)}`.toUpperCase();

/** A notice as an answer carries it. `ref` is a notice to one account's alone. */
export const noticeOut = (row) => ({
  id: row.id,
  kind: row.kind,
  text: row.text,
  link: row.link,
  posted: row.posted,
  effective: row.effective,
  significant: row.significant === 1,
  ref: row.account === null ? null : referenceOf(row.id),
  shown: row.shown,
});

// Each is named, since a compound SELECT orders by its result columns' names.
const COLUMNS =
  "n.id AS id, n.account AS account, n.kind AS kind, n.text AS text, n.link AS link, n.posted AS posted, n.effective AS effective, n.significant AS significant";

/** True, inside a statement on `notices n`, where the session may be listed a notice of that kind. Binds: 1 if it may read a `demand` notice. */
const MAY_READ = "(n.kind <> 'demand' OR ? = 1)";

/** True for a session that may be listed a `demand` notice: an open one, or any on an account with no notebook. */
export const readsDemands = (auth) => auth.open || auth.kid === 0;

/**
 * The statement that lists the notices for a session, oldest first. Two
 * halves, each read from its own index: the notices to this account, and the
 * notices to every account.
 */
export function listNotices(db, auth, time) {
  const demands = readsDemands(auth) ? 1 : 0;
  const since = listedSince(time);
  return db
    .prepare(
      `SELECT ${COLUMNS}, n.shown AS shown
         FROM notices n JOIN accounts a ON a.id = n.account
        WHERE n.account = ? AND ${MAY_READ}
          AND CASE WHEN n.kind = 'suspended' THEN a.suspended IS NOT NULL
                   ELSE n.shown IS NULL OR n.shown > ? END
       UNION ALL
       SELECT ${COLUMNS}, m.shown AS shown
         FROM notices n JOIN accounts a ON a.id = ?
         LEFT JOIN notice_marks m ON m.notice = n.id AND m.account = a.id
        WHERE n.account IS NULL AND n.kind <> 'suspended' AND a.created < n.before AND ${MAY_READ}
          AND (m.shown IS NULL OR m.shown > ?)
        ORDER BY posted, id`,
    )
    .bind(auth.account, demands, since, auth.account, demands, since);
}

/**
 * The statements that mark notices shown at `time`, for a session that may:
 * each id that is a notice listed for it and not marked yet. Any other id
 * changes nothing, so the request tells no one which ids exist. The first
 * mark stands: a notice to the account is marked only while it has none, and
 * a second mark of a notice to every account is ignored.
 *
 * `ids` is one JSON text (src/db.js, idList). A session that may mark may
 * always read a `demand` notice, so no kind is left out here but a
 * `suspended` notice on an account that isn't suspended, which is never
 * listed.
 */
export function markShown(db, account, ids, time) {
  return [
    db
      .prepare(
        `UPDATE notices SET shown = ?
          WHERE account = ? AND shown IS NULL AND id IN (SELECT value FROM json_each(?))
            AND (kind <> 'suspended' OR EXISTS (SELECT 1 FROM accounts WHERE id = notices.account AND suspended IS NOT NULL))`,
      )
      .bind(time, account, ids),
    db
      .prepare(
        `INSERT OR IGNORE INTO notice_marks (account, notice, shown)
         SELECT a.id, n.id, ?
           FROM notices n JOIN accounts a ON a.id = ?
          WHERE n.account IS NULL AND n.kind <> 'suspended' AND a.created < n.before
            AND n.id IN (SELECT value FROM json_each(?))`,
      )
      .bind(time, account, ids),
  ];
}

/**
 * The account's `suspended` notice as an answer carries it, or null. It goes
 * in the body of the refusal `suspended`, so a client can say why without a
 * second request. The script writes the notice and the account's mark
 * together; null is what a mark with no notice answers.
 */
export async function suspendedNotice(db, account) {
  const row = await db
    .prepare(`SELECT ${COLUMNS}, n.shown AS shown FROM notices n WHERE n.account = ? AND n.kind = 'suspended'`)
    .bind(account)
    .first();
  return row ? noticeOut(row) : null;
}

/** The statement the hourly run sweeps with: a notice to one account goes NOTICE_DAYS after it was shown. A `suspended` notice stays while its account is suspended, and is the script's to remove. */
export const sweepNotices = (db, time) =>
  db.prepare("DELETE FROM notices WHERE account IS NOT NULL AND kind <> 'suspended' AND shown <= ?").bind(listedSince(time));
