-- A notice from the service (the plan's step "the service's notice," built
-- before accounts open; BVJ, 2026-12-14): what LIT Bible can put on a
-- reader's devices, since an account keeps no name and no email address.
-- STUDY-DESK-ENCRYPTION.md, "The service's interface," "A notice from the
-- service."
--
-- Like every migration here, this one works with the code deployed before it
-- (README, "Migrations"): two tables that code never reads, and one column
-- that may be empty. A rollback past this version leaves it in place: the
-- earlier code answers no `notices`, refuses nothing as `suspended`, and
-- sweeps nothing here, and takes it all up again when the newer code returns.
--
-- What may be stored is fixed by STUDY-DESK-ENCRYPTION.md, "What the service
-- holds": a notice is plain, LIT Bible can read it, and it names no person.
-- NO REQUEST WRITES TO EITHER TABLE BUT ONE: POST /notices/shown sets a mark.
-- A notice is written, changed, and removed only by scripts/notice.mjs, which
-- BVJ runs at their own terminal, and so is an account's `suspended`.

-- A notice: to one account, or to every account.
CREATE TABLE notices (
  id TEXT PRIMARY KEY,                 -- a UUID the script makes, never used again
  account TEXT REFERENCES accounts(id) ON DELETE CASCADE,  -- whose; NULL for a notice to every account
  kind TEXT NOT NULL,                  -- 'policy' | 'demand' | 'suspended' | 'breach'
  text TEXT NOT NULL,                  -- the finished words: 1 to 1,000 characters of plain text
  link TEXT,                           -- a path on litbible.net, or NULL
  posted TEXT NOT NULL,                -- when it was written
  effective TEXT,                      -- a 'policy' notice only: the day the change takes effect, YYYY-MM-DD
  significant INTEGER NOT NULL DEFAULT 0,  -- a 'policy' notice only: 1 where a store's law calls the change significant
  before TEXT,                         -- to every account only: an account made at or after this time isn't offered it
  shown TEXT                           -- to one account only: when one of its devices first said it was shown
);
CREATE INDEX notices_account ON notices(account);
-- An account has one 'suspended' notice at most: it is "the account's" in the refusal's body.
CREATE UNIQUE INDEX notices_suspended ON notices(account) WHERE kind = 'suspended';
-- The hourly run deletes a notice to one account 90 days after it was shown, by this.
CREATE INDEX notices_shown ON notices(shown) WHERE shown IS NOT NULL;

-- That an account was shown a notice to every account, and when. The first
-- mark stands. It goes with the account, or with the notice.
CREATE TABLE notice_marks (
  account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  notice TEXT NOT NULL REFERENCES notices(id) ON DELETE CASCADE,
  shown TEXT NOT NULL,
  PRIMARY KEY (account, notice)
);
CREATE INDEX notice_marks_notice ON notice_marks(notice);

-- When the account was suspended, or NULL. While it is set, every request
-- from a session of the account but five is refused `suspended`
-- (src/session.js). Nothing else about the account changes.
ALTER TABLE accounts ADD COLUMN suspended TEXT;
