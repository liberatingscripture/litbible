// src/scripts/desk/backup-window.js
//
// "Back up…" (Featherboa Phase 10, SD-53): the sidebar foot's way to back up
// the notebook, to save it in other formats, and to merge a backup into it,
// in one window. It holds what the notebook page's Back up section held
// (export-import.js draws it; All settings still shows the same section).
//
// A float-window.js window, so it is non-modal: it stays up while the reader
// reads, is closed by its x or Escape, and gives focus back to the control that
// opened it. One at a time: opening it again brings the open one forward. The
// foot line loads this module only when "Back up…" is pressed
// (first-use.js), so the export code isn't in the shell's first load.

import { SYNC_META, readLink } from "../../lib/desk-sync-link.mjs";
import { createFloatWindow } from "../float-window.js";
import { deskCtx } from "./desk-ctx.js";
import { mountBackup } from "./export-import.js";

const GAP = 8;
const EDGE = 8;
const MIN_HEIGHT = 200;

/** The open window's handle, or null. */
let current = null;

/**
 * Open the Back up window, or bring the open one forward.
 *
 * @param {{ store: object, ctx?: (() => { client: string, contentVersion: string }) | null, trigger?: HTMLElement | null }} options
 *   `trigger` is the control that opened it: the window sits beside it (above
 *   it when it is low in the window, as the foot line is) and it takes focus
 *   back when the window closes.
 * @returns {Promise<{ close: () => void }>}
 */
export async function openBackup({ store, ctx = null, trigger = null }) {
  if (current) {
    current.win.title.focus({ preventScroll: true });
    return current.handle;
  }

  // Whether this notebook syncs with an account, which the section's words say.
  let linked = false;
  try {
    linked = readLink(await store.getMeta(SYNC_META)) != null;
  } catch (_) {
    /* unread: the words for a notebook kept here alone */
  }
  // Another press while the link was being read.
  if (current) {
    current.win.title.focus({ preventScroll: true });
    return current.handle;
  }

  const win = createFloatWindow({
    heading: "Notebook",
    title: "Back up",
    className: "desk-backup-window",
    attrs: { "data-desk-dock": "", "data-desk-backup-window": "" },
    place(el) {
      const box = trigger?.isConnected ? trigger.getBoundingClientRect() : null;
      const w = el.offsetWidth || 480;
      let left = box ? box.left : innerWidth - w - EDGE;
      left = Math.max(EDGE, Math.min(left, innerWidth - w - EDGE));
      let top = EDGE;
      let room = innerHeight - 2 * EDGE;
      if (box) {
        const above = box.top - GAP - EDGE;
        const below = innerHeight - box.bottom - GAP - EDGE;
        if (box.top > innerHeight / 2 && above >= MIN_HEIGHT) {
          // Above the trigger: its bottom edge stays just over it.
          room = above;
          top = Math.max(EDGE, box.top - GAP - Math.min(el.offsetHeight || room, room));
        } else if (below >= MIN_HEIGHT) {
          room = below;
          top = box.bottom + GAP;
        }
      }
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      el.style.maxHeight = `${Math.max(room, 0)}px`;
    },
    onClose(reason) {
      current = null;
      window.removeEventListener("pagehide", onPageHide);
      if (reason === "close" && trigger?.isConnected) trigger.focus({ preventScroll: true });
    },
  });

  const onPageHide = () => win.close("page");
  const handle = { close: () => win.close("close") };
  current = { win, handle };

  mountBackup(win.body, { store, ctx: ctx ?? deskCtx, linked });
  window.addEventListener("pagehide", onPageHide);
  win.show();
  return handle;
}
