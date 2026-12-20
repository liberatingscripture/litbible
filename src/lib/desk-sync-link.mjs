// src/lib/desk-sync-link.mjs
//
// What says "this browser syncs its notebook," and with which service (the
// plan's step 4g). Pure, and small on purpose: the notebook's store and the
// desk's first stage read it to decide whether to download the connector at
// all, so nothing here may import the connector, the sync rules, or the
// encryption. The header's account entry reads it too, on every page where
// accounts are open: the link where Study runs, and the account page's own
// sign-in where it doesn't (`peekSignedIn`).
//
// THE LINK is one value in the notebook's own meta store (the `meta` table of
// the `lit-desk` database, beside "last backed up"), under SYNC_META:
//
//   { v: 1, link, notebook, service, since }
//
//   link      a random id made when the browser was linked. The sync's own
//             database carries the same id. A sync state whose id differs was
//             made for another copy of the notebook (the browser's data was
//             cleared in part, or a backup of the profile was restored), and
//             is never used.
//   notebook  the account's notebook id, as the service answers it
//   service   the service's origin, one of SERVICES
//   since     when the browser was linked
//
// With no such value the browser isn't linked, the connector is never
// downloaded, and nothing about the notebook leaves the computer. The value
// is in the notebook's database, not beside it, so that a notebook that was
// deleted, or made anew, is not linked: a sync state that outlived its
// notebook would otherwise find every record "missing."
//
// The sync's own state is a second IndexedDB database, SYNC_DB, made only
// when a browser is linked: the device's keys (CryptoKeys that can't be read
// out), the session, the sealed keyring, and one small entry for each row
// (src/lib/desk-sync.mjs). It holds no record in the clear: the only record
// bytes in it are rows this device is keeping until it can read them or their
// time comes, sealed exactly as the service sent them.

/** The key of the link in the notebook's meta store. */
export const SYNC_META = "sync";

/** The sync's own database. */
export const SYNC_DB = "lit-desk-sync";

/** The sync database's store of single values (`kv` in src/scripts/desk/sync/sync-db.js). */
export const SYNC_KV = "kv";

/** The Web Lock one tab holds while it does the syncing for every tab of the browser. */
export const SYNC_LOCK = "lit-desk-sync";

/** The BroadcastChannel the tabs share the sync's status on. Nothing of the notebook travels on it. */
export const SYNC_CHANNEL = "lit-desk-sync";

/** The event a page sends when it has made a place for the status line (`[data-desk-sync-slot]`). */
export const SLOT_EVENT = "desk:sync-slot";

/**
 * The services a browser may be linked to (STUDY-DESK-ENCRYPTION.md, "How a
 * request is carried"). The local one is `wrangler dev` in
 * workers/notebook-service/, and is accepted only on a page that is itself
 * served from this computer.
 */
export const SERVICES = Object.freeze({
  production: "https://notebook.litbible.net",
  preview: "https://notebook-preview.litbible.net",
  local: "http://localhost:8787",
});

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * The service's origin if a page at `pageOrigin` may sync with it, else
 * null. Only the three origins above are ever accepted, whatever a caller
 * hands in: a link is read back from storage, and a stored address must
 * never be able to send a session to another host.
 */
export function allowedService(service, pageOrigin) {
  if (typeof service !== "string") return null;
  if (service === SERVICES.production || service === SERVICES.preview) return service;
  if (service !== SERVICES.local) return null;
  try {
    return LOCAL_HOSTS.has(new URL(pageOrigin).hostname) ? service : null;
  } catch {
    return null;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A new link. `id` is a random UUID (crypto.randomUUID()), `now` this device's time. */
export function makeLink({ id, notebook, service, now }) {
  const link = { v: 1, link: id, notebook, service, since: now };
  if (!readLink(link)) throw new Error("desk-sync: not a link");
  return link;
}

/** A stored link if it is one this code reads, else null. */
export function readLink(value) {
  if (!value || typeof value !== "object" || value.v !== 1) return null;
  if (typeof value.link !== "string" || !UUID.test(value.link)) return null;
  if (typeof value.notebook !== "string" || !UUID.test(value.notebook)) return null;
  if (!Object.values(SERVICES).includes(value.service)) return null;
  return { v: 1, link: value.link, notebook: value.notebook, service: value.service, since: typeof value.since === "string" ? value.since : null };
}

/**
 * Whether the browser holds a database by this name, asked without opening
 * one: true or false, or null where it can't say (a browser without
 * `indexedDB.databases()`, or one that refuses it), and the caller opens as
 * it always did.
 *
 * WHY A LOOK ASKS FIRST (the account try-out, 2026-12-17). The way to open a
 * database "only if it's there" is to open it with no version and abort the
 * upgrade that fires when it isn't. A page that left with such an open still
 * pending (the home page's look, say, as the reader went on to set up an
 * account) held up every open of that name on the next page, the store's own
 * included, for up to ten seconds, in Chrome and Edge alike: the account page
 * gave up on its notebook after a join the service had accepted. A look that
 * finds no database never opens one, so no upgrade is ever begun and aborted.
 *
 * @param {IDBFactory} idb
 * @param {string} name
 * @returns {Promise<boolean | null>}
 */
export async function holdsDatabase(idb, name) {
  if (typeof idb?.databases !== "function") return null;
  try {
    const list = await idb.databases();
    return Array.isArray(list) ? list.some((db) => db?.name === name) : null;
  } catch {
    return null;
  }
}

/**
 * Whether the browser is linked, read without the store and without creating
 * the notebook's database (as the first stage's other looks are,
 * src/lib/desk-first-stage.mjs). Resolves true or false; false when it can't
 * tell, since a page that can't read the notebook has nothing to sync.
 *
 * @param {{ idb: IDBFactory, timeout?: number }} options
 */
export const peekLinked = (options) => peekLink(options).then((link) => link != null);

/**
 * The link itself, read the same way, or null: what the account page needs
 * to know which service this browser is linked to before it loads anything.
 *
 * @param {{ idb: IDBFactory, timeout?: number }} options
 * @returns {Promise<{ v: 1, link: string, notebook: string, service: string, since: string | null } | null>}
 */
export function peekLink({ idb, timeout = 3000 }) {
  return new Promise((resolve) => {
    let done = false;
    const none = null;
    const finish = (answer, db = null) => {
      try {
        db?.close();
      } catch {
        /* already closed */
      }
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(answer);
    };
    const timer = setTimeout(() => finish(none), timeout);
    // No notebook at all: nothing is linked, and nothing is opened (holdsDatabase says why).
    holdsDatabase(idb, "lit-desk").then((held) => {
      if (done) return;
      if (held === false) return finish(none);
      let open;
      try {
        open = idb.open("lit-desk");
      } catch {
        finish(none);
        return;
      }
      // No notebook yet: creating one here would leave an empty database without the store's tables.
      open.onupgradeneeded = () => open.transaction.abort();
      open.onerror = (e) => {
        e?.preventDefault?.();
        finish(none);
      };
      open.onsuccess = () => {
        const db = open.result;
        if (done) return finish(none, db);
        try {
          if (!db.objectStoreNames.contains("meta")) return finish(none, db);
          const req = db.transaction("meta", "readonly").objectStore("meta").get(SYNC_META);
          req.onsuccess = () => finish(readLink(req.result), db);
          req.onerror = () => finish(none, db);
        } catch {
          finish(none, db);
        }
      };
    });
  });
}

/**
 * What the dot on the header's account button stands for, as the pages that
 * sync left it, from the values they kept: one each for a stop, a request
 * that waits, and a notice (`dots`, written by the notices as each is
 * decided: `keepDots` in src/scripts/desk/sync/notice-parts.js), and what
 * is new (`news` less `seen`, which both "OK"s write). Null where nothing
 * stands, or where the sync's state was made for another link (`link` is
 * the notebook's link id; sync-db.js keeps the same under "link").
 *
 * @param {{ link?: unknown, dots?: unknown, news?: unknown, seen?: unknown }} kept
 * @param {string} link
 * @returns {{ stopped: boolean, waiting: boolean, notice: boolean, news: boolean } | null}
 */
export function dotsFrom(kept, link) {
  if (typeof link !== "string" || !link || kept?.link !== link) return null;
  const dots = kept.dots && typeof kept.dots === "object" ? kept.dots : {};
  const known = new Set(Array.isArray(kept.seen) ? kept.seen : []);
  const standing = {
    stopped: dots.stopped === true,
    waiting: dots.waiting === true,
    notice: dots.notice === true,
    news: Array.isArray(kept.news?.unseen) && kept.news.unseen.some((id) => !known.has(id)),
  };
  return Object.values(standing).some(Boolean) ? standing : null;
}

/**
 * The same, read from the sync's own database without the sync and without
 * creating the database: for the header's account entry on a page that runs
 * no sync (About, say), so the dot shows on every page but the account's
 * (BVJ, 2026-12-17). Null where it can't tell.
 *
 * @param {{ idb: IDBFactory, link: string, timeout?: number }} options
 */
export const peekDots = ({ idb, link, timeout = 3000 }) => peekKv({ idb, keys: ["link", "dots", "news", "seen"], timeout }).then((kept) => (kept ? dotsFrom(kept, link) : null));

/**
 * Whether the account page's own sign-in stands in this browser (`account` in
 * the sync's database, src/scripts/desk/sync/sync-db.js): what a phone or a
 * tablet keeps once it signs in, since only Study links a notebook, so that
 * its header can say it is signed in (BVJ, 2026-12-19: “they should be able
 * to tell if the device is signed in or not and give access to the account
 * settings”). A sign-in whose end has passed is none: a session that only
 * signs in is never made longer (STUDY-DESK-ENCRYPTION.md, "How long a
 * session lasts"), so its end is the one it was given. Nor is one kept for a
 * service this page may not use. Yes or no: the token is never handed on.
 *
 * @param {unknown} kept the stored value
 * @param {{ pageOrigin: string, now: number }} at
 */
export function signedInFrom(kept, { pageOrigin, now }) {
  if (!kept || typeof kept !== "object" || kept.v !== 1) return false;
  if (typeof kept.token !== "string" || !kept.token) return false;
  if (!allowedService(kept.service, pageOrigin)) return false;
  const end = typeof kept.expires === "string" ? Date.parse(kept.expires) : NaN;
  return !(end <= now);
}

/**
 * The same, read without the account page and without creating the database:
 * for the header's account entry where Study isn't. False where it can't tell.
 *
 * @param {{ idb: IDBFactory, pageOrigin: string, now?: number, timeout?: number }} options
 * @returns {Promise<boolean>}
 */
export const peekSignedIn = ({ idb, pageOrigin, now = Date.now(), timeout = 3000 }) =>
  peekKv({ idb, keys: ["account"], timeout }).then((kept) => (kept ? signedInFrom(kept.account, { pageOrigin, now }) : false));

/**
 * Values from the sync's own database, read without the sync and without
 * creating the database (holdsDatabase says why): an object of the keys asked
 * for, or null where the browser holds no such database or it can't be read.
 * Only the sync and the account page make it, with its tables.
 *
 * @param {{ idb: IDBFactory, keys: string[], timeout: number }} options
 * @returns {Promise<Record<string, unknown> | null>}
 */
function peekKv({ idb, keys, timeout }) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (answer, db = null) => {
      try {
        db?.close();
      } catch {
        /* already closed */
      }
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(answer);
    };
    const timer = setTimeout(() => finish(null), timeout);
    holdsDatabase(idb, SYNC_DB).then((held) => {
      if (done) return;
      if (held === false) return finish(null);
      let open;
      try {
        open = idb.open(SYNC_DB);
      } catch {
        finish(null);
        return;
      }
      open.onupgradeneeded = () => open.transaction.abort();
      open.onerror = (e) => {
        e?.preventDefault?.();
        finish(null);
      };
      open.onsuccess = () => {
        const db = open.result;
        if (done) return finish(null, db);
        try {
          if (!db.objectStoreNames.contains(SYNC_KV)) return finish(null, db);
          const tx = db.transaction(SYNC_KV, "readonly");
          const store = tx.objectStore(SYNC_KV);
          const kept = {};
          for (const key of keys) {
            const req = store.get(key);
            req.onsuccess = () => {
              kept[key] = req.result;
            };
          }
          tx.oncomplete = () => finish(kept, db);
          tx.onerror = () => finish(null, db);
          tx.onabort = () => finish(null, db);
        } catch {
          finish(null, db);
        }
      };
    });
  });
}
