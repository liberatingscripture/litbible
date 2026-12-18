// src/scripts/desk/sync/sync-db.js
//
// The sync's own storage: a second IndexedDB database beside the notebook's,
// made only when a browser is linked to an account (the plan's step 4g;
// src/lib/desk-sync-link.mjs says what links one). It holds no record in the
// clear: the only record bytes in it are the rows in `held`, sealed exactly
// as the service sent them. What it holds:
//
//   kv    "link"    the link's id, so a state made for another copy of the
//                   notebook is never used
//         "token"   the session (STUDY-DESK-ENCRYPTION.md, "How a request is
//                   carried"); never a cookie, never in local storage
//         "was"     the token of the last session this browser had that opened
//                   the notebook, which is "token" itself until the reader
//                   signs in again. The next session names it once, with its
//                   key proof or when it asks for the spare key, so the
//                   service knows this browser for the device it was (the
//                   spec's "A session new to the notebook"). Gone, with the
//                   rest, when the reader signs out
//         "device"  { id, key: { privateKey, public }, sign }: the device's
//                   key pair, and its signing pair, as CryptoKeys whose
//                   private halves can't be read out (the spec's "Where each
//                   client keeps its keys," "The website")
//         "meta"    the loop's own state: the cursor, the sealed keyring as
//                   the service holds it, the highest key accepted, and when
//                   everything was last in step
//         "told"    { state, at }: the stop the reader was last told of
//                   ("signedOut", say) and when, so the next page doesn't say
//                   it again (./stopped-notice.js)
//         "account" the account page's own sign-in while this browser is
//                   signed in and not linked (mid-setup, or a phone that asked
//                   to delete its account): { v, service, token, expires, way,
//                   rpId }, and during a setup the device's keys, the keyring
//                   sealed to them, and the recovery code sealed to them
//                   (../account/notebook.js). Gone once the browser is linked
//         "code"    a recovery code not yet confirmed, sealed to this
//                   device's own key, with the two groups to ask back
//         "seen"    the ids of the devices and holders this device has told
//                   its reader about (../account/notebook.js, and "OK" on
//                   ./account-notice.js's notice)
//         "asked"   { key, at }: the waiting request the reader was last told
//                   of on a reading page, and when (./account-notice.js)
//         "news"    { at, unseen, told }: when who can open the notebook was
//                   last read to see what is new, the ids found that aren't
//                   in "seen" yet, and those of them the notice has said.
//                   Ids and times only: no name is kept
//         "notices" { shown, told }: the service's notices (the spec's "A
//                   notice from the service," 2026-12-16). `shown` is the
//                   ids of the notices this browser put in front of its
//                   reader and couldn't yet say so to the service (a
//                   session that isn't open or is new to the notebook, or no
//                   answer), so it shows each no more and sends the mark
//                   once it may; `told` is { key, at }, which notices a
//                   reading page last said were waiting, and when. Ids and
//                   times only: no words of a notice are kept
//         "dots"    { stopped, waiting, notice }: which of the dot's reasons
//                   stood when a page that syncs last decided each (a stop
//                   that needs the reader, a request that waits, a notice
//                   not yet shown; ./notice-parts.js, `keepDots`), so a page
//                   that runs no sync shows the dot on the header's account
//                   button too (../account/header-entry.js, through
//                   `peekDots` in desk-sync-link.mjs; BVJ, 2026-12-17). Yes
//                   or no for each, nothing more. What is new is read from
//                   "news" and "seen" instead, which both "OK"s write
//   rowsone entry for each row, by record id (src/lib/desk-sync.mjs)
//   held  rows kept until they can be read or their time comes
//
// The loop writes "meta", `rows`, and `held` together, in one transaction
// (`write`), and nothing else writes them. "token" and "device" are written
// by whoever signs the reader in (step 4h) through the connector, and "was" by
// the connector as a session opens the notebook; "account"
// and "code" are the account page's alone, "seen" and "notices" are the
// account page's and the notice's, and "asked" and "news" are the notice's.
//
// A HANDLE THAT WAS CLOSED STAYS CLOSED (Audit 9, SY9b-2): after `close()`
// every call rejects, so nothing of a stopped sync writes here again (it
// once opened the database anew, and wrote after "Stop syncing" cleared it).
// A connection the browser takes away (another tab deleting the database, or
// a newer page upgrading it) is not a close: the next call opens it again.

import { SYNC_DB, SYNC_KV } from "../../../lib/desk-sync-link.mjs";

const VERSION = 1;
const KV = SYNC_KV;
const ROWS = "rows";
const HELD = "held";

const request = (r) =>
  new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

const committed = (tx) =>
  new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("desk-sync: transaction aborted"));
  });

function open(idb) {
  return new Promise((resolve, reject) => {
    const req = idb.open(SYNC_DB, VERSION);
    req.onupgradeneeded = (event) => {
      const db = req.result;
      if (event.oldVersion < 1) {
        db.createObjectStore(KV);
        db.createObjectStore(ROWS, { keyPath: "id" });
        db.createObjectStore(HELD, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Opens the sync's storage, making it if this browser has none.
 *
 * @param {{ idb?: IDBFactory }} [options]
 */
export async function openSyncDb({ idb = globalThis.indexedDB } = {}) {
  if (!idb) throw new Error("desk-sync: IndexedDB isn't available");
  let db = null;
  let closed = false;
  const refused = () => new Error("desk-sync: the sync's storage was closed");
  const connect = async () => {
    const conn = await open(idb);
    // Another tab deleting the database (signing out) or a newer page upgrading it waits for this one to let go.
    conn.onversionchange = () => {
      conn.close();
      if (db === conn) db = null;
    };
    // Closed while this one was opening: it goes too.
    if (closed) {
      conn.close();
      throw refused();
    }
    db = conn;
    return conn;
  };
  await connect();
  /** A transaction on the open connection, opened again if the browser took it away. Refused once closed. */
  const begin = async (stores, mode) => {
    if (closed) throw refused();
    return (db ?? (await connect())).transaction(stores, mode);
  };

  return {
    /** One value from `kv`. */
    async get(key) {
      const tx = await begin(KV, "readonly");
      return request(tx.objectStore(KV).get(key));
    },

    /** Several values from `kv`, read together. */
    async getAll(keys) {
      const tx = await begin(KV, "readonly");
      const store = tx.objectStore(KV);
      const values = await Promise.all(keys.map((key) => request(store.get(key))));
      return Object.fromEntries(keys.map((key, i) => [key, values[i]]));
    },

    /** Writes values to `kv` together. A value of `undefined` removes its key. Never "meta": that is `write`'s. */
    async set(values) {
      const tx = await begin(KV, "readwrite");
      const done = committed(tx);
      const store = tx.objectStore(KV);
      for (const [key, value] of Object.entries(values)) {
        if (key === "meta") throw new Error("desk-sync: the loop's state is written by the loop");
        if (value === undefined) store.delete(key);
        else store.put(value, key);
      }
      await done;
    },

    /** The loop's state, as the engine reads it (src/lib/desk-sync-engine.mjs, `state`). */
    async read() {
      const tx = await begin([KV, ROWS, HELD], "readonly");
      const [meta, rows, held] = await Promise.all([
        request(tx.objectStore(KV).get("meta")),
        request(tx.objectStore(ROWS).getAll()),
        request(tx.objectStore(HELD).getAll()),
      ]);
      return { meta: meta ?? {}, rows, held };
    },

    /** Commits the loop's state: meta, entries, and kept rows, all or none. */
    async write({ meta, rows, held }) {
      const tx = await begin([KV, ROWS, HELD], "readwrite");
      const done = committed(tx);
      try {
        if (meta) tx.objectStore(KV).put(meta, "meta");
        const entries = tx.objectStore(ROWS);
        for (const entry of rows?.put ?? []) entries.put(entry);
        for (const id of rows?.remove ?? []) entries.delete(id);
        const kept = tx.objectStore(HELD);
        for (const hold of held?.put ?? []) kept.put(hold);
        for (const id of held?.remove ?? []) kept.delete(id);
      } catch (err) {
        try {
          tx.abort();
        } catch {
          /* already finished */
        }
        done.catch(() => {});
        throw err;
      }
      await done;
    },

    /** Empties every table: the keys, the session, and the loop's state. The notebook is not touched. */
    async clear() {
      const tx = await begin([KV, ROWS, HELD], "readwrite");
      const done = committed(tx);
      for (const name of [KV, ROWS, HELD]) tx.objectStore(name).clear();
      await done;
    },

    /** Lets go of the database for good: every call after this rejects, and nothing opens it again. */
    close() {
      closed = true;
      db?.close();
      db = null;
    },
  };
}
