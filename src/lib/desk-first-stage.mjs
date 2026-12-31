// src/lib/desk-first-stage.mjs
//
// The rules of the desk's first stage (src/scripts/desk/first-stage.js;
// Audit 3, LG3-2; BVJ, 2026-11-07, decision 3): a reading page loads only the
// Notebook's tab and a look at the notebook, and the rest of the desk (the
// shell and desk.css) only when there is something to draw or the reader
// reaches for it. Since the Read page's three panes (BVJ, 2026-11-29) the
// Notebook is open beside the text wherever the window holds them, so there
// the shell loads at once; the first stage waits only where the Notebook
// floats, folded to its tab. Pure, apart from the IndexedDB read, which is
// handed its factory, so the tests run it against fake-indexeddb.

import { holdsDatabase } from "./desk-sync-link.mjs";

// The notebook's database, as src/scripts/desk/store.js opens it, and its
// change channel (CHANNEL in desk-store-core.mjs). Repeated here so the first
// stage needn't import either; test/desk-first-stage.test.js holds them equal.
export const DB_NAME = "lit-desk";
export const RECORDS = "records";
export const CHAPTER_INDEX = "chapter";
export const CHANNEL = "lit-desk";
// FOLLOW_FLAG_KEY in desk-bookmarks.mjs: a bookmark this tab follows.
export const FOLLOW_KEY = "lit-desk-follow";
// URL parameters the shell acts on as the page loads: the tour (tour.js) and
// a print link from /desk (print-link.js; PRINT_PARAM in desk-print-notes.mjs).
// A Greek word's `greek` is /desk's, not a reading page's (desk-page.js).
export const LOAD_PARAMS = ["desk-tour", "print"];

/** How long the look at the notebook may take before the shell is loaded anyway. */
export const PEEK_TIMEOUT_MS = 3000;

/**
 * Why the shell loads at once, or null when the first stage can wait.
 * @param {{ panes: boolean, session: (key: string) => string | null,
 *   params: URLSearchParams }} page `panes`: the page opens with the
 *   Notebook beside the text, the Read page's right pane
 *   (html[data-desk-panes], which Layout.astro's pre-paint script stamps;
 *   BVJ, 2026-11-29), which only the shell draws. Where the window can't
 *   hold the panes the Notebook floats folded to its tab, which this stage
 *   draws, and waits.
 */
export function loadAtOnce({ panes, session, params }) {
  if (panes) return "panes";
  if (session(FOLLOW_KEY) != null) return "following";
  const p = LOAD_PARAMS.find((name) => params.has(name));
  return p ? `param:${p}` : null;
}

/**
 * The key range of the records drawn on this page, by the store's `chapter`
 * index ([bookKey, chapter]): the page's one chapter. `IDBKeyRange` is passed
 * in (the browser's or fake-indexeddb's).
 */
export function drawnRange(where, KeyRange) {
  if (!where?.bookKey || !Number.isInteger(where.chapter)) return null;
  return KeyRange.only([where.bookKey, where.chapter]);
}

/**
 * Whether the notebook holds anything this page draws: true, false, or null
 * when it can't tell (the caller then loads the shell, which says what went
 * wrong as it always has). Never creates the database: a browser that has
 * kept nothing has none, and opening it without a version would make an
 * empty one the store's own open (version 1) would then find with no tables.
 * So creation is aborted, which leaves nothing behind.
 *
 * @param {{ idb: IDBFactory, KeyRange: typeof IDBKeyRange,
 *   where: { bookKey: string, chapter: number } | null, timeout?: number }} options
 */
export function peekNotebook({ idb, KeyRange, where, timeout = PEEK_TIMEOUT_MS }) {
  const range = drawnRange(where, KeyRange);
  if (!range) return Promise.resolve(false);
  return new Promise((resolve) => {
    let done = false;
    const finish = (answer, db = null) => {
      try { db?.close(); } catch (_) {}
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(answer);
    };
    const timer = setTimeout(() => finish(null), timeout);
    // No notebook at all: nothing to draw, and nothing is opened (holdsDatabase, desk-sync-link.mjs).
    holdsDatabase(idb, DB_NAME).then((held) => {
      if (done) return;
      if (held === false) return finish(false);
      let open;
      try {
        open = idb.open(DB_NAME);
      } catch (_) {
        finish(null);
        return;
      }
      let created = false;
      open.onupgradeneeded = () => {
        created = true;
        open.transaction.abort();
      };
      open.onerror = (e) => {
        e?.preventDefault?.();
        finish(created ? false : null);
      };
      open.onsuccess = () => {
        const db = open.result;
        if (done) return finish(null, db);
        try {
          if (!db.objectStoreNames.contains(RECORDS)) return finish(null, db);
          const req = db
            .transaction(RECORDS, "readonly")
            .objectStore(RECORDS)
            .index(CHAPTER_INDEX)
            .count(range);
          req.onsuccess = () => finish(req.result > 0, db);
          req.onerror = () => finish(null, db);
        } catch (_) {
          finish(null, db);
        }
      };
    });
  });
}

/**
 * How far to move a floating panel (lit-panel.js) that grew after it was
 * placed, when the desk's rows arrive late, in px (negative is up), placing it
 * again as `showPanel` would. One placed above what opened it grows upward, so
 * the text it sat above stays clear, or goes below that text when there is no
 * longer room above; one below stays, moved up only as far as the window's
 * foot needs. Either way it is kept `edge` inside the window, its top winning.
 * Window coordinates.
 *
 * @param {{ before: { top: number, bottom: number }, after: { top: number, bottom: number },
 *   trigger: { top: number, bottom: number } | null, viewport: number, edge?: number }} m
 */
export function grownPanelShift({ before, after, trigger, viewport, edge = 12, gap = 8 }) {
  const height = after.bottom - after.top;
  const growth = height - (before.bottom - before.top);
  if (!(growth > 0)) return 0;
  let dy = 0;
  if (trigger && before.bottom <= trigger.top + 1) {
    if (after.top - growth >= edge) dy = -growth;
    else if (trigger.bottom + gap + height <= viewport - edge) dy = trigger.bottom + gap - after.top;
    else dy = edge - after.top;
  } else {
    const over = after.bottom - (viewport - edge);
    if (over > 0) dy = -over;
  }
  if (after.top + dy < edge) dy = edge - after.top;
  return Math.round(dy);
}

/**
 * Load and start the shell (stage two). `importer` gives the module, whose
 * `startShell` resolves with the Notebook's API, or null when the Notebook
 * didn't come up; either failure ends in `stand` (the page without the desk).
 * Resolves with the API or null.
 */
export function loadStageTwo(importer, { handOver = null, stand }) {
  return Promise.resolve()
    .then(importer)
    .then((m) => m.startShell({ handOver }))
    .then(
      (api) => {
        if (!api) stand();
        return api ?? null;
      },
      (err) => {
        console.error("Study: the notebook didn't load", err);
        stand();
        return null;
      },
    );
}
