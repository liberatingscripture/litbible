// src/scripts/desk/account/header-entry.js
//
// The header's way into an account (the plan's step 4h; BVJ, 2026-11-24):
// “Sign in” at the end of the header's tools, and, once this browser is
// signed in, “Account ▾,” whose menu holds the sync's status, the account
// page, and “Sign out.” Under the full header's width the menu sheet's rows
// say the same (`data-account-row`): “Sign in,” or the account page and
// “Sign out.”
//
// WHAT “SIGNED IN” IS. Where Study runs, this browser's notebook is linked to
// an account: a computer signed in and not yet linked is mid-setup, and its
// header still says “Sign in.” Where Study isn't (a phone, a tablet), only
// Study links a notebook, so it is the account page's own sign-in, kept in the
// sync's database (`peekSignedIn`; BVJ, 2026-12-19: “they should be able to
// tell if the device is signed in or not and give access to the account
// settings”). The menu's row to the account page names what is there
// (`data-account-home`): “Account and devices” for a linked notebook, and
// “Account settings” for a phone's or a tablet's basics.
//
// desk-gate.js loads this wherever accounts are open, Study or not. It is two
// small reads (is the notebook linked? is the account page signed in?) and a
// disclosure. It brings no encryption and starts no sync:
// test/desk-sync-gate.test.js holds what it may import.
//
// The status in the menu is the status line's own slot
// (`data-desk-sync-slot`; ../sync/status-line.js), which a page that syncs
// fills by itself, with “Reconnect” where there is something to try. So on a
// page that runs no connector (About, say) the menu holds its two links
// alone. The dot on the button is the sync's notices' (../sync/notice-parts.js,
// `markDots`), drawn by header.css.
//
// THE DOT ON EVERY PAGE BUT THE ACCOUNT'S (BVJ, 2026-12-17: “the dot should
// appear on any page (except account), but the notification bar should keep
// the same behavior”). A page that syncs paints the dot itself. On a page
// that runs no sync (`dots` from desk-gate.js), this reads what the pages
// that sync kept (`peekDots`: a stop, a request that waits, a notice, what
// is new) and, only where one stands, loads the one painter to say it. No
// bar comes up here, and the account page draws its own.
//
// “Sign out” is a link to the account page (`#sign-out`), which asks first
// where a notebook is linked, and on a phone's or a tablet's basics brings the
// page's own “Sign out” into view with focus: one place signs out.
//
// THE ENTRY IS AS WIDE AS WHAT IT SHOWS (E231; BVJ, 2026-11-25: with the
// button holding “Sign in”'s width there was a gap beside it, and “the rest
// of the header scoots over to stay next to it”). The button and the words
// are not one width, and which of the two a browser gets is read from the
// notebook, after the page has painted. So this module leaves a note of what
// it showed (LAST_KEY, in local storage), Layout.astro's pre-paint script
// stamps it on <html> (LAST_ATTR), and header.css holds the button's room
// from the first paint where it says “in.” Nothing beside the entry moves on
// a page load, in either case. The note is only that: what shows always comes
// from the notebook. Where the two differ (another tab linked this browser,
// or signed it out), the tools move once and the note is put right.
//
// The menu is a disclosure, as the header's Learn, Study, and About menus are
// (src/scripts/header-menus.js, where each is a <details>): a button with
// aria-expanded over plain links and at most one button. Arrow Down or Up on the button opens it at its
// first or last item, the arrows, Home, and End move among them, Escape closes
// it and returns to the button, and a press elsewhere or Tab out closes it.

import { SLOT_EVENT, peekDots, peekLink, peekSignedIn } from "../../../lib/desk-sync-link.mjs";
import { setTip } from "../../tip.js";

/** What the header showed in this browser last: "in" while it is signed in (its notebook linked, where Study runs); absent otherwise. */
export const LAST_KEY = "lit-desk-account-last";

/** The same on `<html>`, stamped before paint by Layout.astro, which repeats the key since it can't import. */
export const LAST_ATTR = "data-account-last";

function ownStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // storage is blocked: no note, and the tools move once on each page
  }
}

const parts = (entry) => ({
  link: entry.querySelector("[data-account-signin]"),
  button: entry.querySelector("[data-account-button]"),
  menu: entry.querySelector("[data-account-menu]"),
});

/** What the arrows move among: the menu's links and buttons that show and can be used. */
const itemsOf = (menu) => [...menu.querySelectorAll("a, button")].filter((el) => el.closest("[hidden]") == null && el.getAttribute("aria-disabled") !== "true");

/** The entries whose menu is wired: once each, however often they are drawn. */
const wired = new WeakSet();

/**
 * Draws each entry for this browser, and wires the menu where there is one.
 * It can be called again: the account page does when it opens accounts in a
 * browser for the first time (no stamp before paint, so desk-gate.js never
 * called this), when it links the browser or stops syncing in it, and when
 * its own sign-in is kept or dropped (signing in or out where Study isn't).
 *
 * `dots` is true where the page runs no sync, so the dot is read here
 * (desk-gate.js says so; the account page's own calls leave it false).
 *
 * @param {{ doc?: Document, idb?: IDBFactory, storage?: Storage | null, dots?: boolean }} [env]
 * @returns {Promise<"in" | "out" | null>} which the header shows; null where the page has no entry
 */
export async function start({ doc = globalThis.document, idb = globalThis.indexedDB, storage = ownStorage(), dots = false } = {}) {
  const entries = [...doc.querySelectorAll("[data-account-entry]")];
  if (!entries.length) return null;
  const root = doc.documentElement;
  // Where Study runs the link says (a sign-in not yet linked is mid-setup); where it doesn't, the account page's sign-in.
  const study = root.getAttribute("data-desk") === "on";
  const pageOrigin = doc.defaultView?.location?.origin ?? globalThis.location?.origin ?? "";
  const [link, signedIn] = await Promise.all([
    idb ? peekLink({ idb }).catch(() => null) : null, // no notebook to read: “Sign in”
    idb && !study ? peekSignedIn({ idb, pageOrigin }).catch(() => false) : false,
  ]);
  const linked = link != null;
  const signed = linked || signedIn;

  const now = signed ? "in" : "out";
  showRows(doc, now, linked ? "study" : "basics");
  for (const entry of entries) {
    const { link, button, menu } = parts(entry);
    if (signed && link && button) {
      link.hidden = true;
      button.hidden = false;
      setTip(button, "Account");
    } else if (link && button) {
      // Signed out of a browser that was signed in when the page drew: the words again, and the menu shut.
      link.hidden = false;
      button.hidden = true;
      button.setAttribute("aria-expanded", "false");
      if (menu) menu.hidden = true;
    }
    entry.setAttribute("data-account-state", now);
  }

  // The note for the next page's first paint, and the stamp kept in step with it.
  try {
    if (signed) storage?.setItem(LAST_KEY, "in");
    else storage?.removeItem(LAST_KEY);
  } catch {
    /* storage is full or blocked: the next page moves its tools once */
  }
  if (signed) root.setAttribute(LAST_ATTR, "in");
  else root.removeAttribute(LAST_ATTR);
  const fresh = signed ? entries.filter((entry) => !wired.has(entry)) : [];
  if (fresh.length) {
    for (const entry of fresh) wired.add(entry);
    wire(fresh, doc);
  }
  // Not waited for: the entry is drawn, and the dot follows once its reasons are read (and the painter fetched).
  // Only a page that syncs keeps them, so a sign-in with no notebook linked has none.
  if (linked && dots && !doc.querySelector("[data-account-page]")) showDots({ doc, idb, link: link.link });
  return now;
}

/**
 * Shows the rows that say which, and hides the rest: the menu sheet's “Sign in”
 * or its account rows (`data-account-row`), and in either menu the row to the
 * account page that names what is there (`data-account-home`: "study" for a
 * linked notebook's “Account and devices,” "basics" for a phone's or a
 * tablet's “Account settings”). By `hidden`, so the menu's keys pass over them.
 */
function showRows(doc, now, home) {
  for (const el of doc.querySelectorAll("[data-account-row], [data-account-home]")) {
    const row = el.getAttribute("data-account-row");
    const kind = el.getAttribute("data-account-home");
    el.hidden = (row != null && row !== now) || (kind != null && kind !== home);
  }
}

/**
 * The dot, on a page that runs no sync, from what the pages that sync kept.
 * The painter (../sync/notice-parts.js) is loaded only where a reason
 * stands, so a reader with nothing waiting downloads nothing more. A stop
 * stands the other three down, as the notices' own painting does.
 */
async function showDots({ doc, idb, link }) {
  let standing = null;
  try {
    standing = await peekDots({ idb, link });
  } catch {
    standing = null;
  }
  if (!standing) return;
  try {
    const { markDots } = await import("../sync/notice-parts.js");
    const { stopped } = standing;
    markDots(doc, "stopped", stopped);
    markDots(doc, "waiting", !stopped && standing.waiting);
    markDots(doc, "notice", !stopped && standing.notice);
    markDots(doc, "news", !stopped && standing.news);
  } catch (err) {
    console.error("Study: the dot on the account button couldn’t be shown", err);
  }
}

function wire(entries, doc) {
  let open = null;

  function close({ focus = false } = {}) {
    if (!open) return;
    const { button, menu } = parts(open);
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    open = null;
    if (focus) button.focus();
  }

  function show(entry, at) {
    if (open !== entry) close();
    const { button, menu } = parts(entry);
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
    open = entry;
    // The status line fills its slot when the page says one is showing (a page that syncs; elsewhere nothing hears this).
    doc.dispatchEvent(new CustomEvent(SLOT_EVENT));
    const items = itemsOf(menu);
    if (at === "first") items[0]?.focus();
    else if (at === "last") items.at(-1)?.focus();
  }

  for (const entry of entries) {
    const { button, menu } = parts(entry);
    if (!button || !menu) continue;

    button.addEventListener("click", () => {
      if (open === entry) close();
      else show(entry);
    });

    button.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        show(entry, "first");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        show(entry, "last");
      }
    });

    menu.addEventListener("keydown", (e) => {
      const items = itemsOf(menu);
      if (!items.length) return;
      const i = items.indexOf(doc.activeElement);
      let next = null;
      if (e.key === "ArrowDown") next = items[(i + 1) % items.length];
      else if (e.key === "ArrowUp") next = items[(i - 1 + items.length) % items.length];
      else if (e.key === "Home") next = items[0];
      else if (e.key === "End") next = items.at(-1);
      if (!next) return;
      e.preventDefault();
      next.focus();
    });

    entry.addEventListener("focusout", (e) => {
      if (open === entry && e.relatedTarget && !entry.contains(e.relatedTarget)) close();
    });
  }

  doc.addEventListener("click", (e) => {
    if (open && !open.contains(e.target)) close();
  });
  doc.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) close({ focus: open.contains(doc.activeElement) });
  });
}
