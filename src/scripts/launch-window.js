// src/scripts/launch-window.js
//
// The launch's announcement window (src/lib/launch.mjs; NX-32, NX-33):
// LaunchPopover.astro draws it from BVJ's words, and this opens it under the
// rules every announcement shares (announcement-gate.js: never on a
// session's first page, a link shared into scripture, the pages people open
// to act or to read terms, Study's pages, or over scripture), once per
// reader (its own cookie, launchCookie), and only through the launch's last
// day. It announces Study's opening, so it opens only where Study runs
// (<html data-desk="on">): a phone or tablet, which has no Study, never sees
// it. Closing it any way (×, Escape, the backdrop, or one of its links)
// keeps the cookie, so it never opens again in that browser.
//
// start() runs as the page loads; test/launch.test.js calls it with its own
// page, launch, and day.

import { shouldAnnounce } from "./announcement-gate.js";
import { LAUNCH, launchCookie, launchLive } from "../lib/launch.mjs";
import { dayOf } from "../lib/news.mjs";
import { roomFor } from "./window-room.js";

const COOKIE_DAYS = 365;

/**
 * Opens the launch's window where its rules allow.
 * @param {{ doc?: Document, launch?: object | null, today?: string, gate?: (options: object) => boolean, idle?: (fn: () => void) => void }} [env]
 * @returns {boolean} whether it opens
 */
export function start({
  doc = document,
  launch = LAUNCH,
  today = dayOf(),
  gate = shouldAnnounce,
  idle = (fn) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200)),
} = {}) {
  const dialog = doc.getElementById("launch-window");
  if (!dialog || !launch?.window || typeof dialog.showModal !== "function") return false;
  const cookie = launchCookie(launch);

  const keep = () => {
    const expires = new Date(Date.now() + COOKIE_DAYS * 864e5).toUTCString();
    doc.cookie = `${cookie}=1; expires=${expires}; path=/; SameSite=Lax`;
  };
  const close = () => {
    if (dialog.classList.contains("is-closing")) return;
    keep();
    dialog.classList.add("is-closing");
    setTimeout(() => dialog.close(), 250);
  };
  doc.getElementById("launch-window-close")?.addEventListener("click", close);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  for (const link of dialog.querySelectorAll("a[href]")) link.addEventListener("click", keep);

  // The gate counts the page whatever it answers, so it is asked on every
  // page; the launch's own rules come after it.
  const allowed = gate({ cookie, skip: () => doc.documentElement.dataset.desk !== "on" || !launchLive(launch, today) });
  if (!allowed) return false;
  idle(() => {
    roomFor(dialog);
    dialog.showModal();
  });
  return true;
}

if (typeof document !== "undefined" && document.getElementById("launch-window")) start();
