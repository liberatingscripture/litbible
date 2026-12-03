// src/scripts/read-ahead.js
//
// /read, once it is drawn and idle, fetches the files a chapter needs and it
// does not, so a chapter picked there opens whole under the crossfade (BVJ,
// 2026-12-02; Q291). The list is in the page (src/lib/read-ahead.mjs writes
// it as the build ends; the dev server's is null): the page's own files for
// every reader, and Study's for a window that shows Study beside the text. A
// prefetch only fetches: none of it runs on /read. A reader whose device
// asks to save data, or whose connection is slow, gets none of it, and the
// chapter fetches its own as it opens.

/** The width from which a chapter's page has Study's panes (header.css, desk-frame.js). */
const STUDY_FROM = "(min-width: 1100px)";

/**
 * The files to fetch, or none.
 * @param {{ list: { page: string[], study: string[] } | null, study: boolean,
 *   connection?: { saveData?: boolean, effectiveType?: string } | null }} here
 */
export function filesAhead({ list, study, connection = null }) {
  if (!list || connection?.saveData || /2g$/.test(connection?.effectiveType ?? "")) return [];
  return study ? [...list.page, ...list.study] : list.page;
}

/**
 * @param {{ doc?: Document, win?: Window }} [env]
 */
export function start({ doc = globalThis.document, win = globalThis.window } = {}) {
  if (!doc || !win) return;
  let list = null;
  try {
    list = JSON.parse(doc.getElementById("read-ahead")?.textContent || "null");
  } catch {
    /* no list: a chapter fetches its own files */
  }
  const study = doc.documentElement.dataset.desk === "on" && win.matchMedia(STUDY_FROM).matches;
  const files = filesAhead({ list, study, connection: /** @type {any} */ (win.navigator).connection });
  if (!files.length) return;
  const fetchAll = () => {
    for (const file of files) {
      const link = doc.createElement("link");
      link.rel = "prefetch";
      link.as = file.endsWith(".css") ? "style" : "script";
      link.href = file;
      doc.head.append(link);
    }
  };
  const whenIdle = () =>
    win.requestIdleCallback ? win.requestIdleCallback(fetchAll, { timeout: 2000 }) : win.setTimeout(fetchAll, 200);
  if (doc.readyState === "complete") whenIdle();
  else win.addEventListener("load", whenIdle, { once: true });
}

start();
