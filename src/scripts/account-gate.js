// src/scripts/account-gate.js
//
// The account pages' gate (the plan's step 4h). /account/, /account/connect/
// and /delete-account/ load this file and nothing else of the account: the
// page's code (./desk/account/page.js) is a dynamic import, made only where
// accounts are open on this page's address or the Study Desk is on, so no
// other reader downloads it.
//
// ACCOUNTS ARE OPEN WHEREVER A NOTEBOOK SERVICE ACCEPTS THE PAGE (BVJ,
// 2026-12-18, the private beta's decision 2, STUDY-DESK.md): the beta
// address, `beta2027.litbible.net`, and litbible.net once Featherboa's branch
// merges, both signing in to the production service. A branch's `pages.dev`
// preview has no service that takes it, so accounts stay closed there. The
// reader's switch (?account=preview) is gone from this branch; `main` keeps
// its own until the merge.
//
// A PAGE SERVED FROM THIS COMPUTER KEEPS THE SWITCH, for development:
// ?account=preview points it at the preview's service, ?account=local at
// `wrangler dev`, and ?account=off closes accounts again. Layout.astro's
// pre-paint script reads the parameter first, stores the choice (on this
// computer's pages only; every other page removes the old key), and takes it
// out of the address, so by the time this file runs there is usually nothing
// left in the address to read. readSwitch still reads it, for a page that
// runs without that script. A browser whose notebook is already linked to an
// account uses its link, whatever this says (page.js reads that).
//
// The hosts, the key and the values are src/lib/desk-account-words.mjs's
// (OPEN_HOSTS, LOCAL_HOSTS, SWITCH_KEY, SWITCH_VALUES), repeated here because
// shared reader code never imports a desk module statically;
// test/desk-account-page.test.js holds the two together.

const KEY = "lit-desk-account";
const VALUES = ["preview", "local"];
const OPEN = ["litbible.net", "beta2027.litbible.net"];
const LOCAL = ["localhost", "127.0.0.1", "[::1]"];

/**
 * The service this page signs in to: "production" on OPEN's addresses, the
 * stored switch ("preview" or "local") on this computer's pages, else null
 * (accounts closed). Reads `?account=` on this computer's pages, takes it out
 * of the address on any page, and removes the old key everywhere else.
 */
export function readSwitch(win = window) {
  let host = "";
  let stored = null;
  try {
    const url = new URL(win.location.href);
    host = url.hostname;
    const local = LOCAL.includes(host);
    const asked = url.searchParams.get("account");
    if (!local || asked === "off") win.localStorage.removeItem(KEY);
    else if (VALUES.includes(asked)) win.localStorage.setItem(KEY, asked);
    if (asked !== null) {
      url.searchParams.delete("account");
      win.history.replaceState(win.history.state, "", url.pathname + url.search + url.hash);
    }
    if (local) stored = win.localStorage.getItem(KEY);
  } catch {
    /* no storage, or no address to read: the host alone decides */
  }
  if (OPEN.includes(host)) return "production";
  return VALUES.includes(stored) ? stored : null;
}

const root = typeof document === "undefined" ? null : document.querySelector("[data-account-page]");
if (root) {
  const open = readSwitch();
  // Layout.astro stamped data-account before paint from what was stored then. Where the page
  // turns out closed (?account=off just now, a service this page may not reach, a page that
  // didn't load), the stamp comes off, so the page's own note shows again.
  const closed = () => document.documentElement.removeAttribute("data-account");
  if (open || document.documentElement.dataset.desk === "on") {
    import("./desk/account/page.js")
      .then((page) => page.start({ root, open }))
      .then((started) => {
        if (!started) closed();
      })
      .catch((err) => {
        console.error("LIT Bible account: the page didn't load", err);
        closed();
      });
  } else {
    closed();
  }
}
