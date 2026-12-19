// src/scripts/desk/store.js
//
// The notebook in this browser: one IndexedDB database, kept in step across
// the reader's open tabs with a BroadcastChannel (STUDY-DESK.md, "How it would
// be built", Storage). The thin shell over src/lib/desk-store-core.mjs, which
// decides what each change writes; this file only commits the plans (its own,
// and a multi-record one from a caller, through `commit`) and tells the other
// tabs which records moved.
//
// Records are stored as the format's logical records, unchanged (principle 6:
// a field or kind this code doesn't know is written back as it came).
//
// Every write this tab makes for the reader also leaves a history entry
// (src/lib/desk-history.mjs): the records it touched, as they stood just before
// and just after. That is recorded here, in the one place every write passes
// through, so a note, a bookmark, a highlight that merges with its neighbours
// and a deletion are all undoable without each caller saying how. A change
// that arrives from another tab is never an entry, and neither is the purge
// of expired trash at open or the history's own undo and redo, which write
// with `record: false`. `onEntry` and `lastEntry` are how the history hears.
//
// A change that depends on what the notebook holds (deleting, undoing a
// deletion, the purge, the history's own steps, the note editor's save) reads
// and writes in one transaction, through `change`, so another tab's write
// can't land between the reading and the writing (BA13). And a write that
// fails partway is aborted, so none of it is kept (BA5): under the IndexedDB
// spec a request that throws (a record the browser can't clone, say) doesn't
// abort the transaction by itself, and the requests before it would commit.
//
// Persistent storage is asked for on the first write, not on load. Chrome
// grants it by engagement without asking, but Firefox shows a prompt, and
// asking a reader with an empty notebook would be asking for nothing.
// Safari grants it mainly to Home Screen web apps and clears script-written
// storage after seven days of use without a visit, which is why export (1d)
// and sync (phase 4) are the real backup.

import {
  CHANNEL,
  changeKinds,
  changeMessage,
  listenerSet,
  metaMessage,
  planDelete,
  planPurge,
  planSave,
  planUndo,
  planWrite,
  readChangeKinds,
  readChangeMessage,
  readChangeSheets,
  readMetaMessage,
  touched,
} from "../../lib/desk-store-core.mjs";
import { isNoop, makeEntry } from "../../lib/desk-history.mjs";
import { migrateRecord } from "../../lib/desk-records.mjs";
import { SYNC_META, readLink } from "../../lib/desk-sync-link.mjs";

export const DB_NAME = "lit-desk";
const DB_VERSION = 1;
export const RECORDS = "records";
const META = "meta";

const request = (r) =>
  new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

// Records as this code reads them (migrateRecord: a renamed note marker by
// its new name, E10), in memory only. A record is never rewritten for being
// read; the next write of it carries the new form. Every read goes through
// this, the history's "before" included, so what a change compares is alike.
const current = (result) => (Array.isArray(result) ? result.map(migrateRecord) : result && migrateRecord(result));

// A failed request's error event reaches the transaction before the transaction
// aborts and takes the error (tx.error is still null while it is dispatched),
// and nothing here prevents that default, so every such failure ends in the
// abort below, which is where the error is read. Settling on the error event
// rejected with null and lost the name (Chrome's full disk, QuotaExceededError).
const committed = (tx) =>
  new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("desk-store: transaction aborted"));
  });

function openDatabase() {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, DB_VERSION);
    // Version-aware (DI-11): each step runs for a database older than it, so a
    // later DB_VERSION adds its own `if (oldVersion < 2) { … }` and never
    // re-creates a store that exists, which would abort every reader's upgrade.
    open.onupgradeneeded = (event) => {
      const db = open.result;
      if (event.oldVersion < 1) {
        const records = db.createObjectStore(RECORDS, { keyPath: "id" });
        records.createIndex("kind", "kind");
        // A record not on the text has no bookKey, so it simply isn't indexed.
        records.createIndex("chapter", ["bookKey", "chapter"]);
        db.createObjectStore(META);
      }
    };
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
}

/** The last request for persistent storage that a store started (askToPersist). */
let persistRequest = Promise.resolve();

/** Resolves once that request has landed. Only the store's tests wait on it; the app never does. */
export const settled = () => persistRequest;

/** How long to wait for the database before treating the browser as keeping none (NB-12). */
const OPEN_TIMEOUT_MS = 8000;

/** `openDatabase`, or a rejection if the browser never answers (a WebKit failure just after it starts). */
function openDatabaseInTime() {
  return new Promise((resolve, reject) => {
    let gaveUp = false;
    const timer = setTimeout(() => {
      gaveUp = true;
      reject(new Error("desk-store: the browser didn't open the database in time"));
    }, OPEN_TIMEOUT_MS);
    openDatabase().then(
      (db) => {
        clearTimeout(timer);
        if (gaveUp) db.close();
        else resolve(db);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

/**
 * The name of the error every read and write rejects with once a newer page
 * in another tab has upgraded the database past this page's DB_VERSION
 * (Audit 8, DI8-5). Only a reload can open it again, so a caller that wants
 * to say so tells it by this name.
 */
export const NOTEBOOK_UPGRADED = "NotebookUpgradedError";

function upgradedElsewhere(cause) {
  const err = new Error("desk-store: a newer page in another tab updated the notebook; reload this page", { cause });
  err.name = NOTEBOOK_UPGRADED;
  return err;
}

/**
 * Open the notebook. Rejects when this browser can't keep one (IndexedDB
 * missing or refused, as some private windows do); the panel says so.
 *
 * @param {{ ctx: () => { client: string, contentVersion: string } }} options
 *   what every record this tab writes is stamped with
 */
export async function openStore({ ctx }) {
  if (!globalThis.indexedDB) throw new Error("desk-store: IndexedDB isn't available");
  // A newer version of the site opening the database in another tab (a later
  // DB_VERSION), or deleting it, waits for this one to let go. The next call
  // here opens it again (DI8-5), as readonly-notebook.js does: that works
  // after a deletion, and after an upgrade it fails with `NOTEBOOK_UPGRADED`,
  // which reaches the caller as any failed write does. Until then every call
  // threw on the closed connection, for the rest of the page's life.
  let db = null;
  let reopening = null;
  const use = (conn) => {
    conn.onversionchange = () => {
      conn.close();
      if (db === conn) db = null;
    };
    db = conn;
    return conn;
  };
  use(await openDatabaseInTime());
  // The connection, opened again when a version change closed it. Only then
  // is there an await: with it open, each caller makes its transaction at
  // once, so transactions keep the order they were asked for.
  const reopen = () =>
    (reopening ??= openDatabaseInTime().then(
      (conn) => {
        reopening = null;
        return use(conn);
      },
      (err) => {
        reopening = null;
        throw err?.name === "VersionError" ? upgradedElsewhere(err) : err;
      },
    ));

  // A listener may ask for only the kinds of record it draws (BA107), so a
  // bookmark moving as the reader reads (MOVE_KIND) doesn't redraw a list of notes.
  const listeners = listenerSet();
  const notify = (ids, origin, kinds, sheets) => listeners.notify(ids, origin, kinds, sheets);
  const metaListeners = new Set();
  const notifyMeta = (key, origin) => {
    for (const fn of metaListeners) {
      try {
        fn(key, origin);
      } catch (err) {
        console.error("Study: a meta listener failed", err);
      }
    }
  };

  let channel = null;
  if (globalThis.BroadcastChannel) {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (e) => {
      const ids = readChangeMessage(e.data);
      if (ids) notify(ids, "other-tab", readChangeKinds(e.data), readChangeSheets(e.data));
      const key = readMetaMessage(e.data);
      if (key) notifyMeta(key, "other-tab");
    };
  }

  const read = async (fn) => {
    const tx = (db ?? (await reopen())).transaction(RECORDS, "readonly");
    return current(await request(fn(tx.objectStore(RECORDS))));
  };

  async function getMeta(key) {
    const tx = (db ?? (await reopen())).transaction(META, "readonly");
    return request(tx.objectStore(META).get(key));
  }

  // Other tabs hear a meta change, so a line drawn from it (What's new's
  // "since your last visit") doesn't outlive it there (BA96).
  async function setMeta(key, value) {
    const tx = (db ?? (await reopen())).transaction(META, "readwrite");
    tx.objectStore(META).put(value, key);
    await committed(tx);
    channel?.postMessage(metaMessage(key));
    notifyMeta(key, "this-tab");
  }

  /**
   * Takes the notebook off this browser: every record and every meta value
   * but the browser's own (`persistAsked`), in one transaction. Signing out
   * of an account does this once all of it is in the account (BVJ,
   * 2026-12-18; `account/CLAUDE.md`, rule 14). Every listener hears it, here
   * and in other tabs (a message naming no kinds is heard by all), so each
   * view draws an empty notebook. Another tab's undo finds its record gone
   * and refuses, as for any change it was overtaken by, and an open sheet's
   * next save finds it gone (`planSheetChange`). Returns how many records went.
   */
  async function forgetAll() {
    const tx = (db ?? (await reopen())).transaction([RECORDS, META], "readwrite");
    const records = tx.objectStore(RECORDS);
    const meta = tx.objectStore(META);
    const ids = await request(records.getAllKeys());
    const keys = (await request(meta.getAllKeys())).filter((key) => key !== "persistAsked");
    records.clear();
    for (const key of keys) meta.delete(key);
    await committed(tx);
    channel?.postMessage(changeMessage(ids));
    for (const key of keys) channel?.postMessage(metaMessage(key));
    notify(ids, "this-tab", null);
    for (const key of keys) notifyMeta(String(key), "this-tab");
    return ids.length;
  }

  let entrySeq = 0;
  let latest = null;
  const entryListeners = new Set();
  const entryId = () => globalThis.crypto?.randomUUID?.() ?? `entry-${Date.now().toString(36)}-${++entrySeq}`;

  /**
   * Write a plan in one transaction and tell everyone. `build` is the plan, or
   * a function that makes it from what the notebook holds: it is handed
   * `{ get, all }`, which read inside the same transaction, and may return
   * null to write nothing. It must await nothing but those reads, or the
   * transaction closes under it. Resolves to the plan written, or null.
   *
   * With `record` (the default) it also remembers the change for the history:
   * the records it touches are read in the same transaction, ahead of the
   * writes (requests in a transaction run in the order they were made, so
   * those reads see the notebook as it was), and the entry is announced once
   * the write is safe. Anything that throws before then aborts the whole
   * transaction and rejects with its own error.
   */
  /** Transactions waiting for what they read before they write (writeNow). */
  const reading = new Set();

  async function apply(build, { record = true, kinds: heardAs = null } = {}) {
    if (typeof build !== "function" && !build.put.length && !build.remove.length) return build;
    const tx = (db ?? (await reopen())).transaction(RECORDS, "readwrite");
    const done = committed(tx);
    // Handled below; this keeps an abort from also reporting itself unhandled.
    done.catch(() => {});
    const objects = tx.objectStore(RECORDS);
    let plan;
    let ids = [];
    let was = [];
    try {
      if (typeof build === "function") {
        reading.add(tx);
        try {
          plan = await build({
            get: async (id) => current(await request(objects.get(id))),
            all: async () => current(await request(objects.getAll())),
            byChapter: async (bookKey, chapter) => current(await request(objects.index("chapter").getAll([bookKey, chapter]))),
          });
        } finally {
          reading.delete(tx);
        }
      } else plan = build;
      if (plan && (plan.put.length || plan.remove.length)) {
        ids = touched(plan);
        // The history needs them, and so do the listeners that draw only some
        // kinds: a record that changes kind, or goes, is heard as what it was.
        was = ids.map((id) => objects.get(id));
        for (const r of plan.put) objects.put(r);
        for (const id of plan.remove) objects.delete(id);
      }
    } catch (err) {
      try {
        tx.abort();
      } catch {
        /* already finished */
      }
      throw err;
    }
    await done;
    if (!ids.length) return plan ?? null;
    const before = was.map((r) => r.result ?? null);
    // A followed bookmark's move says what it is (MOVE_KIND), so the views that
    // would redraw for any bookmark can stay quiet about it (E9).
    const kinds = heardAs ?? changeKinds(plan, before);
    channel?.postMessage(changeMessage(ids, kinds, plan.put));
    if (record) {
      const entry = makeEntry(plan, new Map(ids.map((id, i) => [id, current(before[i])])), entryId());
      // A change that left the notebook as it found it isn't worth undoing,
      // and clears `latest` so a caller asking for its entry gets nothing
      // rather than the one before.
      latest = isNoop(entry) ? null : entry;
      if (latest) {
        for (const fn of entryListeners) {
          try {
            fn(entry);
          } catch (err) {
            console.error("Study: a history listener failed", err);
          }
        }
      }
    }
    notify(ids, "this-tab", kinds);
    return plan;
  }

  // Asked once a visit (DI-5). Chrome answers `persist()` silently, by how much
  // the reader uses the site, so a "no" on the first write says little about a
  // notebook in daily use months later: a stored "no" is asked again after a
  // day. Firefox asks the reader, and a refusal there is theirs to keep, so
  // "dismissed" is final everywhere but where a "no" was a silent one.
  let persistAsked = false;
  const PERSIST_RETRY_MS = 86_400_000;
  function askToPersist() {
    if (persistAsked || !navigator.storage?.persist) return;
    persistAsked = true;
    persistRequest = requestPersist();
  }
  async function requestPersist() {
    try {
      if (await navigator.storage.persisted()) return;
      const asked = await getMeta("persistAsked");
      if (asked && (asked.granted || Date.now() - Date.parse(asked.at) < PERSIST_RETRY_MS)) return;
      const granted = await navigator.storage.persist();
      await setMeta("persistAsked", { at: new Date().toISOString(), granted });
      notify([], "this-tab", null);
    } catch {
      /* not offered here; the notebook still works */
    }
  }

  const store = {
    get: (id) => read((s) => s.get(id)),
    all: () => read((s) => s.getAll()),
    byChapter: (bookKey, chapter) => read((s) => s.index("chapter").getAll([bookKey, chapter])),
    byKind: (kind) => read((s) => s.index("kind").getAll(kind)),

    /**
     * Small facts about this notebook that aren't records (when a copy was last
     * saved, whether the browser was asked to keep it). Never synced or exported.
     */
    getMeta,
    setMeta,
    forgetAll,

    /** Save a new or edited record. */
    async save(record) {
      await apply(planSave(record));
      askToPersist();
      return record;
    },

    /**
     * Commit a plan that writes several records at once (a highlight that
     * merges with its neighbours, and the history's undo and redo), in one
     * transaction. Refuses a malformed record before anything is written.
     * Resolves to the plan; an empty one does nothing. The change is
     * remembered for the history unless `record` is false, which is how the
     * history writes its own undo and redo.
     */
    async commit(plan, { record = true } = {}) {
      const checked = planWrite(plan);
      if (!checked.put.length && !checked.remove.length) return plan;
      await apply(checked, { record });
      askToPersist();
      return plan;
    },

    /**
     * Write a plan for a page that is going away (`pagehide`), when nothing
     * after the event will run (BA72): the writes are made before this
     * returns, with no read first, and the transaction is committed at once.
     * A transaction that has to read, or that isn't committed, doesn't
     * survive the page closing, and neither does one opened behind a
     * transaction still waiting for its read, so those are aborted first:
     * they could never finish, and the caller writes what they would have
     * (checked in Chrome, 2026-10-27). Not remembered for the history.
     * Throws on a malformed record, as `commit` refuses one, and where a
     * version change closed the database (there is no time to open it again
     * as the page closes); returns whether anything was written.
     */
    writeNow(plan) {
      const checked = planWrite(plan);
      if (!checked.put.length && !checked.remove.length) return false;
      if (!db) throw new Error("desk-store: the notebook was closed for a newer page in another tab");
      for (const stuck of reading) {
        try {
          stuck.abort();
        } catch {
          /* already finished */
        }
      }
      reading.clear();
      const tx = db.transaction(RECORDS, "readwrite");
      const objects = tx.objectStore(RECORDS);
      for (const r of checked.put) objects.put(r);
      for (const id of checked.remove) objects.delete(id);
      tx.commit?.();
      // No read before it, so a removal's kind isn't known (changeKinds says so).
      channel?.postMessage(changeMessage(touched(checked), changeKinds(checked), checked.put));
      return true;
    },

    /**
     * A change that depends on what the notebook holds now, read and written
     * in one transaction. `build({ get, all, byChapter })` reads through
     * those and nothing else, and returns the plan, or null to write nothing.
     * (`byChapter` is for the follower, which reads as often as the reader
     * moves a verse: Q486.) The plan
     * is written as it is, so a caller writing the reader's own record checks
     * it first (planSave, planWrite). Resolves to what `build` returned.
     * Remembered for the history unless `record` is false. `kinds`, when
     * given, is what listeners are told the change touched, in place of the
     * kinds it did (a bookmark moving as the reader reads says MOVE_KIND).
     */
    async change(build, { record = true, kinds = null } = {}) {
      let made = null;
      await apply(
        async (reads) => {
          made = await build(reads);
          return made ? { put: made.put ?? [], remove: made.remove ?? [] } : null;
        },
        { record, kinds },
      );
      if (made) askToPersist();
      return made;
    },

    /** Delete a record; resolves to the trash record that holds it. */
    async remove(id) {
      const plan = await store.change(async ({ get }) => {
        const record = await get(id);
        return record && record.kind !== "trash" ? planDelete(record, ctx()) : null;
      });
      return plan?.trash ?? null;
    },

    /** Undo a deletion; resolves to the record brought back, or null. */
    async undo(trashId) {
      const plan = await store.change(async ({ get }) => {
        const trash = await get(trashId);
        // planUndo checks what it brings back as any write is checked (DI-10, RC-1).
        return trash?.kind === "trash" ? planUndo(trash, ctx()) : null;
      });
      return plan?.record ?? null;
    },

    /**
     * Ask the browser to keep the notebook now, because the reader pressed a
     * button (DI-5). Resolves to true (granted), false (not granted), or null
     * where the browser can't be asked.
     */
    async askToKeep() {
      if (!navigator.storage?.persist) return null;
      try {
        const granted = await navigator.storage.persist();
        await setMeta("persistAsked", { at: new Date().toISOString(), granted });
        notify([], "this-tab", null);
        return granted;
      } catch {
        return null;
      }
    },

    /**
     * Whether the browser has promised to keep the notebook: true, false, or
     * null where it can't say.
     */
    async persisted() {
      try {
        return navigator.storage?.persisted ? await navigator.storage.persisted() : null;
      } catch {
        return null;
      }
    },

    /**
     * Called with (ids, "this-tab" | "other-tab", kinds) after a change. With
     * no `filter` that is every change. A view that draws only some kinds
     * says which (BA107): `{ kinds: ["highlight"] }` hears a change that
     * touches one, `{ except: ["place"] }` one that touches anything else.
     * What a change touches includes what it replaced or removed, and a
     * deleted record counts as its own kind as well as "trash", so a
     * deletion reaches the view that drew the record. `kinds` is null when
     * they couldn't be told (a tab running an older page), and that is heard
     * by all. Returns the way to unsubscribe.
     */
    subscribe(fn, filter) {
      return listeners.add(fn, filter);
    },

    /** Called with (key, "this-tab" | "other-tab") after a meta value is set (BA96). */
    onMeta(fn) {
      metaListeners.add(fn);
      return () => metaListeners.delete(fn);
    },

    /**
     * Called with each history entry (src/lib/desk-history.mjs) as this tab
     * writes it. Changes from other tabs, the purge below and the history's
     * own undo and redo make none.
     */
    onEntry(fn) {
      entryListeners.add(fn);
      return () => entryListeners.delete(fn);
    },

    /**
     * The entry the latest write made, or null when it made none (it changed
     * nothing). A caller reads it straight after awaiting its own write, to
     * offer that one change back.
     */
    lastEntry: () => latest,
  };

  // Trash past its 30 days keeps only its tombstone (desk-records). Not
  // something the reader did, so not something to undo.
  // Read and written together, so a restore in another tab meanwhile isn't
  // answered with an emptied trash record beside the record it brought back.
  await apply(async ({ all }) => planPurge(await all(), new Date().toISOString()), { record: false });

  // The synced notebook (the plan's step 4g). A browser linked to an account
  // holds one meta value saying so (src/lib/desk-sync-link.mjs), and only
  // then is the connector downloaded: the loop, the encryption and the status
  // line are in no other reader's page. Not waited for, so a notebook opens
  // as fast linked as not, and a connector that fails to start costs the
  // reader nothing but the sync, which says so in the console.
  let syncLoaded = false;
  const followLink = async () => {
    const linked = readLink(await getMeta(SYNC_META)) != null;
    // With no link there is nothing to load, unless a connector is running here and has to stop.
    if (!linked && !syncLoaded) return;
    const { startSync } = await import("./sync/start.js");
    syncLoaded = true;
    await startSync({ store });
  };
  const followLinkSafely = () => followLink().catch((err) => console.error("Study: syncing didn’t start", err));
  // Linked or unlinked from here on, in this tab (the account pages) or another.
  metaListeners.add((key) => {
    if (key === SYNC_META) followLinkSafely();
  });
  followLinkSafely();

  return store;
}
