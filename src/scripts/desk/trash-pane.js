// src/scripts/desk/trash-pane.js
//
// The Trash place's one pane on /study (Featherboa's Phase 9d;
// SITE-FEATHERBOA.md, "The places"): a head row with the lede and, at its end,
// "Empty trash…" (shown only while something is held), which asks first in
// its own place (ask-in-place.js), and since Q491 (BVJ, 2026-12-10) is the one
// way to empty the trash at once; under it the rows, each with Restore, and Restore all
// (trash-list.js). No Panes control. The pane's host (place-pane.js) puts
// `el` in the scroller. It follows the other tabs (store.subscribe).

import { planEmptyTrashNow, trashHeld } from "../../lib/desk-notebook.mjs";
import { planWrite, QUIET_KINDS } from "../../lib/desk-store-core.mjs";
import { openAskInPlace } from "./ask-in-place.js";
import { el } from "./dom.js";
import { plural } from "./desk-text.js";
import { createTrashList, trashLede } from "./trash-list.js";

const NO_NOTEBOOK =
  "This browser isn’t letting the site keep a Notebook. Private windows sometimes don’t. Open the site in a regular window to keep notes.";

/** The question "Empty trash…" asks (All settings' "Empty the trash now" said it until Q491). */
const question = (n) => `Are you sure? The words of ${plural(n, "deleted item", "deleted items")} will be gone for good. This can’t be undone.`;
const FAILED = "That couldn’t be saved in this browser, so nothing was wiped. Try again.";
const said = (n) => `The trash is empty. The words of ${plural(n, "item", "items")} are gone.`;

/**
 * @param {{ store: object | null, storeError?: unknown, ctx: () => object,
 *   announce: (message: string) => void }} options
 * @returns {{ el: HTMLElement, focus: () => void, destroy: () => void }}
 */
export function createTrashPane({ store, storeError = null, ctx, announce }) {
  const root = el("div", "desk-trash-pane");
  const head = el("div", "desk-trash-pane__head");
  const lede = el("p", "desk-trash-pane__lede", store ? trashLede() : NO_NOTEBOOK);
  lede.tabIndex = -1;
  head.append(lede);
  root.append(head);

  if (!store) {
    if (storeError) console.error("Study: the notebook didn't open", storeError);
    return {
      el: root,
      focus: () => lede.focus(),
      destroy() {},
    };
  }

  // As likely as Restore all, so a level up from plain red words: red on the red tint, never filled (BVJ, 2026-12-19; E327).
  const empty = el("button", "kit-btn kit-btn--danger-tinted desk-trash-pane__empty", "Empty trash…");
  empty.type = "button";
  empty.hidden = true;
  head.append(empty);
  const askSlot = el("div", "desk-trash-pane__ask");
  askSlot.hidden = true;
  const list = createTrashList({ store, ctx, announce, onChange: () => refresh() });
  root.append(askSlot, list.el);

  let held = 0;
  let asking = false;
  let seq = 0;
  let gone = false;

  function closeAsk() {
    asking = false;
    askSlot.replaceChildren();
    askSlot.hidden = true;
    empty.hidden = held <= 0;
  }

  async function refresh() {
    const mine = ++seq;
    let records;
    try {
      records = await store.all();
    } catch (err) {
      // What is drawn stays; the next change heard reads again.
      console.error("Study: the notebook didn't read", err);
      return;
    }
    if (gone || mine !== seq) return;
    draw(records);
  }

  function draw(records) {
    held = trashHeld(records);
    list.draw(records);
    if (asking && held <= 0) closeAsk();
    empty.hidden = asking || held <= 0;
  }

  async function writeEmpty() {
    let plan = null;
    try {
      await store.change(
        async ({ all }) => {
          plan = planEmptyTrashNow(await all());
          return plan.put.length || plan.remove.length ? planWrite(plan) : null;
        },
        // Not remembered for undo: undoing it would bring back what it was for.
        { record: false },
      );
    } catch (err) {
      console.error("Study: the notebook write failed", err);
      return false;
    }
    await refresh();
    if (plan.put.length) announce(said(plan.put.length));
    return true;
  }

  empty.addEventListener("click", () => {
    asking = true;
    empty.hidden = true;
    askSlot.hidden = false;
    openAskInPlace({
      slot: askSlot,
      question: question(held),
      confirm: "Empty trash",
      failed: FAILED,
      onCancel: () => {
        closeAsk();
        empty.focus();
      },
      onConfirm: writeEmpty,
      onDone: () => {
        closeAsk();
        // The button hides with nothing held, so focus lands on the lede.
        (empty.hidden ? lede : empty).focus();
      },
    });
  });

  const unsubscribe = store.subscribe(() => refresh(), { except: QUIET_KINDS });
  refresh();

  return {
    el: root,
    focus() {
      // Asking, Cancel: the safe answer, as the question first focused.
      const target = asking
        ? askSlot.querySelector(".desk-ask__buttons > button:last-child") ?? lede
        : !empty.hidden
        ? empty
        : list.el.querySelector("button:not([hidden])") ?? lede;
      target.focus();
    },
    destroy() {
      gone = true;
      if (typeof unsubscribe === "function") unsubscribe();
    },
  };
}
