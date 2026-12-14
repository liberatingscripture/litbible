-- The spare key (step SK3 of STUDY-DESK.md, "Order of work," 4; BVJ's
-- decision of 2026-11-26): the service's holder, the record of hand-overs,
-- and what the service keeps about a session so that it can tell one that is
-- new to the notebook from one that has been there.
-- STUDY-DESK-ENCRYPTION.md, "The service's holder," "A session new to the
-- notebook," and "The service's interface," "The spare key."
--
-- Like every migration here, this one works with the code deployed before it
-- (README, "Migrations"): columns that may be empty or have a default, two
-- tables, and indexes no row written by the earlier code falls under. That
-- code never reads any of it. A rollback past this version leaves it in
-- place: the earlier code would answer a service's holder as it answers any
-- holder (README, "The spare key," says what that means), and a session it
-- opens is taken up by the newer code when that returns (src/session.js,
-- authenticate).
--
-- What may be stored is still fixed by STUDY-DESK-ENCRYPTION.md, "What the
-- service holds." The service key's private half is a Worker secret and is
-- never in this database or its backups.

-- A service's holder ("The service's holder"). Its record is sealed with
-- HPKE to the service key its `sk` names, so the record is HPKE's `enc` and a
-- ciphertext where a recovery or passkey holder's is a nonce and a
-- ciphertext: `record_enc` holds the one, `record_ct` the other, and its
-- `record_nonce` is the empty string. Both columns are NULL on every other
-- kind of holder.
ALTER TABLE holders ADD COLUMN sk INTEGER;
ALTER TABLE holders ADD COLUMN record_enc TEXT;
-- The interface's rule `one_service`, held by the database too.
CREATE UNIQUE INDEX holders_service ON holders(account) WHERE kind = 'service';
-- The hourly run finds the records still sealed to an older service key by this.
CREATE INDEX holders_sk ON holders(sk) WHERE kind = 'service';

-- What the service keeps for each session ("A session new to the notebook").
-- When it first became open on the account's notebook; NULL until it has.
ALTER TABLE sessions ADD COLUMN opened TEXT;
-- 1 for a session that is never new: it set the notebook up, came in by
-- approval, or was open on the notebook at a time when it had no service's
-- holder.
ALTER TABLE sessions ADD COLUMN never_new INTEGER NOT NULL DEFAULT 0;
-- The one device id it has asked the spare key for and been answered.
ALTER TABLE sessions ADD COLUMN asked TEXT;
-- The token hash of a remembered session it named when it asked (`was`),
-- kept beside it until it opens the notebook.
ALTER TABLE sessions ADD COLUMN was TEXT;

-- Every session the preview already holds that is attached to a device
-- opened its notebook when no notebook had a service's holder, so it is one
-- that is never new.
UPDATE sessions SET opened = created, never_new = 1 WHERE device IS NOT NULL;

-- A session the service remembers for 90 days after it ends, in two cases:
-- it ran out, or a session that is new removed its device while it wasn't
-- new itself. A later session of the same device names it (`was`) and takes
-- over its entry and its standing. Only the hash of its token is kept.
CREATE TABLE remembered (
  token_hash TEXT PRIMARY KEY,         -- base64url(SHA-256(token)), as in `sessions`
  account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  device TEXT NOT NULL,                -- the entry it was attached to
  opened TEXT NOT NULL,                -- its standing: when it first opened the notebook
  never_new INTEGER NOT NULL,          -- and whether it was one that is never new
  ended TEXT NOT NULL                  -- when it ended; it is forgotten 90 days on
);
CREATE INDEX remembered_account ON remembered(account, device);
CREATE INDEX remembered_ended ON remembered(ended);

-- The record of hand-overs ("The record of hand-overs"): each time the
-- service hands the keyring to a signed-in session. The 20 newest for an
-- account, each for at most 90 days. No request removes one. Plain, and it
-- names no one: no address, no session.
CREATE TABLE handovers (
  account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  device TEXT NOT NULL,                -- the device id the keyring was sealed for
  platform TEXT NOT NULL,              -- the kind of device, in the asking device's own word
  through TEXT,                        -- the kind of the way in the session came through, if it still stood
  at TEXT NOT NULL                     -- when
);
CREATE INDEX handovers_account ON handovers(account, at);
CREATE INDEX handovers_at ON handovers(at);
