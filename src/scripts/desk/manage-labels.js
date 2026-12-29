// src/scripts/desk/manage-labels.js
//
// "Manage labels…": make, rename, and delete a label, and add all the saved passages
// that carry one to a collection (D13, step 5). It opens from the last line of
// the Notebook place's Label ▾ (SD-50, NB-22, E332; labels stay on saved passages only, E149, E324) and
// the former /notebook page's Labels section, moved here with its behavior:
// every write goes through the store, so Ctrl+Z undoes it, and a deletion
// offers the undo bar. A reader's words are put on the page as text, never as
// HTML.
//
// A float-window.js window (non-modal; outside the shared panels' one slot),
// placed under the control that opened it. One at a time: opening it again
// focuses the open one. It redraws when the notebook changes, and on close it
// removes everything it added and gives focus back to its trigger.

import { createFloatWindow } from "../float-window.js";
import {
  labelCounts,
  liveLabels,
  planCreateLabel,
  planDeleteLabel,
  planRenameLabel,
} from "../../lib/desk-labels.mjs";
import { collectionName, labelRecords, planLabelRulesToItems, rulesUsing } from "../../lib/desk-collections.mjs";
import { planWrite, QUIET_KINDS } from "../../lib/desk-store-core.mjs";
import { openAddLabel } from "./collections/add-records.js";
import { undoEntry } from "./history.js";
import { showUndo } from "./undo-bar.js";
import { el } from "./dom.js";
import { plural } from "./desk-text.js";

// What a write that the browser refused says (quota, a database closed by
// another tab's upgrade).
const WRITE_FAILED = "That couldn’t be saved in this browser, so nothing changed. Try again.";

export const MANAGE_LABELS_LEDE =
  "Labels are your own tags for saved passages. Choose saved passages in the list, then press Label… to put one on them. The Label filter shows the saved passages that carry one.";

const labelMessages = {
  empty: "Type a name first.",
  duplicate: "You already have a label with that name.",
  readonly: "That label was saved by a newer version, so it can’t be changed here.",
  missing: "That label isn’t in the Notebook any more.",
  failed: WRITE_FAILED,
};

const WIDTH = 440;
const GAP = 8;
const MIN_HEIGHT = 200;

/** The open window's handle, or null. */
let current = null;

/**
 * Open the window, or focus it if it is open.
 * @param {{ store: object, ctx: () => object, trigger?: HTMLElement | null,
 *   announce?: (message: string) => void }} options
 *   `trigger` is the control that opened it: the window sits below it, and
 *   focus goes back to it when the window closes.
 * @returns {Promise<{ close: () => void }>}
 */
export async function openManageLabels({ store, ctx, trigger = null, announce = () => {} }) {
  if (current) {
    current.win.title.focus({ preventScroll: true });
    return current.handle;
  }

  let renderSeq = 0;
  // The records the last draw saw, for the label rows' collections.
  let latestRecords = [];
  let unsubscribe = () => {};

  // Under what opened it and as tall as the room there, its labels scrolling
  // inside it; from the header's foot where that room is little.
  const place = (win, room) => {
    const at = trigger?.isConnected ? trigger.getBoundingClientRect() : null;
    const left = at ? at.left : innerWidth - WIDTH - 16;
    const under = at && room.bottom - at.bottom - 2 * GAP >= MIN_HEIGHT ? at.bottom + GAP : 0;
    const top = Math.max(room.top + GAP, under || room.top + 2 * GAP);
    win.style.left = `${Math.max(GAP, Math.min(left, innerWidth - WIDTH - GAP))}px`;
    win.style.top = `${top}px`;
    win.style.setProperty("--window-most", `${room.bottom - top - GAP}px`);
  };

  const win = createFloatWindow({
    heading: "Notebook",
    title: "Manage labels",
    className: "desk-manage-labels",
    attrs: { "data-desk-dock": "" },
    place,
    onClose: (reason) => {
      unsubscribe();
      renderSeq++;
      current = null;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
      void reason;
    },
  });

  const body = win.body;
  const lede = el("p", "desk-manage-labels__lede", MANAGE_LABELS_LEDE);
  const form = el("form", "desk-manage-labels__new");
  const newId = "deskManageLabelsNew";
  const newLabel = el("label", "", "New label");
  newLabel.htmlFor = newId;
  const box = el("input", "kit-field");
  box.type = "text";
  box.id = newId;
  box.maxLength = 60;
  box.autocomplete = "off";
  // Adding a label is the window's one main action, filled, as "New sheet…" is on the list of sheets; the rows'
  // Rename and Delete are a list's commands (BVJ, 2026-12-19; E327).
  const add = el("button", "kit-btn kit-btn--filled", "Add");
  add.type = "submit";
  form.append(newLabel, box, add);
  const labelError = el("p", "desk-manage-labels__error", null);
  labelError.setAttribute("role", "alert");
  labelError.hidden = true;
  const labelList = el("ul", "desk-manage-labels__list");
  const noLabels = el("p", "desk-manage-labels__empty", "No labels yet.");
  noLabels.hidden = true;
  body.append(lede, form, labelError, labelList, noLabels);

  const sayLabel = (message) => {
    labelError.hidden = !message;
    labelError.textContent = message ?? "";
  };

  async function render() {
    const seq = ++renderSeq;
    const records = await store.all();
    if (seq !== renderSeq || !win.isOpen()) return;
    latestRecords = records;
    drawLabels(records);
  }

  function drawLabels(records) {
    const labels = liveLabels(records);
    const counts = labelCounts(records);
    noLabels.hidden = labels.length > 0;
    // A row being renamed keeps its field: the list is redrawn around it only
    // when nothing in it has focus.
    if (labelList.contains(document.activeElement) && document.activeElement.matches("input")) return;
    labelList.replaceChildren(...labels.map((l) => labelRow(l, counts.get(l.id) ?? 0)));
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    sayLabel(null);
    const done = await writeOver((records) => planCreateLabel(records, box.value, ctx()));
    if (!done.ok) return sayLabel(labelMessages[done.reason]);
    box.value = "";
    announce(`Label “${done.label.name}” added.`);
  });

  function labelRow(label, count) {
    const li = el("li", "desk-manage-labels__label");
    li.dataset.id = label.id;
    const name = el("span", "desk-manage-labels__name", label.name);
    const used = el("span", "desk-manage-labels__used", count ? `On ${plural(count, "item", "items")}` : "Not used yet");
    const rename = el("button", "kit-btn kit-btn--plain", "Rename");
    rename.type = "button";
    rename.dataset.act = "rename";
    rename.setAttribute("aria-label", `Rename label ${label.name}`);
    const del = el("button", "kit-btn kit-btn--danger", "Delete");
    del.type = "button";
    del.dataset.act = "delete";
    del.setAttribute("aria-label", `Delete label ${label.name}`);
    // "Add all saved passages labeled Advent…" (D13, step 5), and saved
    // footnotes' (E324's part C), each shown where the label is on one: the
    // pick window with decision 23's two choices.
    const ADD_ALL = [
      ["savedPassage", "saved passages", "add-all"],
      ["footnotePin", "saved footnotes", "add-all-footnotes"],
    ];
    const addAlls = ADD_ALL.flatMap(([kind, many, act]) => {
      const count = labelRecords(latestRecords, label.id, kind).length;
      if (!count) return [];
      const addAll = el("button", "kit-btn kit-btn--plain", `Add all ${many} labeled ${label.name}…`);
      addAll.type = "button";
      addAll.dataset.act = act;
      addAll.setAttribute("aria-haspopup", "dialog");
      addAll.addEventListener("click", () => {
        const at = addAll.getBoundingClientRect();
        openAddLabel({
          store,
          ctx,
          label: { id: label.id, name: label.name },
          count,
          kind,
          near: { left: at.left, top: at.bottom + GAP },
          back: () => addAll,
        });
      });
      return [addAll];
    });
    li.append(name, used, rename, ...addAlls, del);

    const focusAct = (act) => labelList.querySelector(`[data-id="${CSS.escape(label.id)}"] [data-act="${act}"]`)?.focus();

    rename.addEventListener("click", () => {
      const rform = el("form", "desk-manage-labels__rename");
      const input = el("input", "kit-field");
      input.type = "text";
      input.maxLength = 60;
      input.value = label.name;
      input.setAttribute("aria-label", `New name for label ${label.name}`);
      const save = el("button", "kit-btn kit-btn--tinted", "Save");
      save.type = "submit";
      const cancel = el("button", "kit-btn kit-btn--tinted", "Cancel");
      cancel.type = "button";
      rform.append(input, save, cancel);
      li.replaceChildren(rform);
      input.focus();
      input.select();
      const back = async () => {
        // The list is not redrawn around a focused field (drawLabels), so the
        // form lets go of focus first, or it would stay on screen (DK8-1).
        if (document.activeElement === input) input.blur();
        await render();
        focusAct("rename");
      };
      cancel.addEventListener("click", back);
      rform.addEventListener("keydown", (e) => {
        // Escape ends an IME or dead-key composition first (GF8a-10); it
        // cancels the rename, not the window.
        if (e.key === "Escape" && !e.isComposing) {
          e.stopPropagation();
          back();
        }
      });
      rform.addEventListener("submit", async (e) => {
        e.preventDefault();
        sayLabel(null);
        const done = await writeOver((records) => planRenameLabel(records, label.id, input.value, ctx()));
        if (!done.ok) return sayLabel(labelMessages[done.reason]);
        announce(`Label renamed to “${done.label.name}.”`);
        back();
      });
    });

    /**
     * What the rules using the label hold, by kind (a saved passage's rule, a
     * saved footnote's; E324's part C): "3 saved passages and 1 saved
     * footnote" (`counted`), "saved passages" (`kinds`), and the total.
     */
    function heldBy(using) {
      const NOUNS = { savedPassage: ["saved passage", "saved passages"], footnotePin: ["saved footnote", "saved footnotes"] };
      const kinds = Object.keys(NOUNS).filter((k) => using.some(({ rule }) => rule.match.kind === k));
      const counts = kinds.map((k) => [k, labelRecords(latestRecords, label.id, k).length]);
      const total = counts.reduce((sum, [, c]) => sum + c, 0);
      const shown = counts.filter(([, c]) => c > 0);
      const listed = shown.length ? shown : counts;
      // One alone reads "its saved passage"; beside another kind each takes its number.
      const word = ([k, c]) => (c === 1 ? (listed.length > 1 ? `1 ${NOUNS[k][0]}` : NOUNS[k][0]) : `${c} ${NOUNS[k][1]}`);
      return {
        total,
        counted: listed.map(word).join(" and "),
        kinds: kinds.map((k) => NOUNS[k][1]).join(" and "),
      };
    }

    /** Delete the label; `keep` turns the rules that use it into the records they hold, in the same write (one Ctrl+Z). */
    async function deleteLabel(keep) {
      const held = heldBy(rulesUsing(latestRecords, label.id));
      sayLabel(null);
      const index = Array.from(labelList.children).indexOf(li);
      let refused = [];
      let kept = 0;
      const done = await writeOver((records) => {
        const gone = planDeleteLabel(records, label.id, ctx());
        if (!gone.ok || !keep) return gone;
        const turned = planLabelRulesToItems(records, label.id, ctx());
        refused = turned.refused;
        kept = turned.put.length;
        return { ...gone, plan: { put: [...turned.put, ...gone.plan.put], remove: gone.plan.remove } };
      });
      if (!done.ok) {
        await render();
        return sayLabel(labelMessages[done.reason]);
      }
      const entry = store.lastEntry();
      await render();
      const buttons = labelList.querySelectorAll('[data-act="delete"]');
      (buttons[Math.min(index, buttons.length - 1)] ?? box).focus();
      const was = done.stripped ? ` It was on ${plural(done.stripped, "item", "items")}.` : "";
      const full = refused.length
        ? ` ${plural(refused.length, "collection was", "collections were")} full, so ${refused.length === 1 ? "its" : "their"} rule stays and says the label is gone.`
        : "";
      const stays = keep && kept ? ` Its ${held.kinds || "saved passages"} stay in the collections that used it.` : "";
      showUndo(`Label “${label.name}” deleted.${was}${stays}${full}`, async () => {
        await undoEntry(entry);
        await render();
      });
    }

    // A label a collection's rule uses asks first, on the row (D13, step 5).
    function askKeep(using) {
      const names = [...new Set(using.map(({ collection }) => collectionName(collection)))];
      const where = names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
      const group = el("div", "desk-manage-labels__ask");
      group.setAttribute("role", "group");
      const held = heldBy(using);
      const text = el("p", "desk-manage-labels__ask-text", `${label.name} is used by ${where}. Keep its ${held.counted} there?`);
      text.id = `deskManageLabelsKeep-${label.id}`;
      group.setAttribute("aria-labelledby", text.id);
      const yes = el("button", "kit-btn kit-btn--tinted", held.total === 1 ? "Yes, keep it" : "Yes, keep them");
      yes.type = "button";
      // Keeping and deleting are as likely, so both are tinted; Cancel is less likely than either, so plain (BVJ,
      // 2026-12-19: how likely a button is to be used sets its level, never its place in a row).
      const no = el("button", "kit-btn kit-btn--tinted", "No, just delete the label");
      no.type = "button";
      const cancel = el("button", "kit-btn kit-btn--plain", "Cancel");
      cancel.type = "button";
      group.append(text, yes, no, cancel);
      li.replaceChildren(group);
      cancel.focus();
      const back = async () => {
        await render();
        focusAct("delete");
      };
      cancel.addEventListener("click", back);
      group.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !e.isComposing) {
          e.stopPropagation();
          back();
        }
      });
      yes.addEventListener("click", () => deleteLabel(true));
      no.addEventListener("click", () => deleteLabel(false));
    }

    del.addEventListener("click", () => {
      const using = rulesUsing(latestRecords, label.id);
      if (using.length) askKeep(using);
      else deleteLabel(false);
    });
    return li;
  }

  /**
   * Plan a change over the notebook as it is, and write it, in one
   * transaction (DI-9): another tab's write between the read and the write
   * can't be overwritten from a stale copy. `make` takes every record and
   * returns a plan, or a result with `ok` and a `plan` (the labels'); a result
   * that isn't `ok`, or an empty plan, writes nothing. Resolves to what `make`
   * returned.
   */
  async function writeOver(make, { record = true } = {}) {
    let made;
    try {
      await store.change(
        async ({ all }) => {
          made = make(await all());
          const plan = made?.plan ?? made;
          const none = !plan || made.ok === false || !(plan.put?.length || plan.remove?.length);
          return none ? null : planWrite(plan);
        },
        { record },
      );
    } catch (err) {
      // The transaction aborted: nothing was written, and the reader is told (GF8a-2).
      console.error("Study: the notebook write failed", err);
      return { ok: false, reason: "failed" };
    }
    return made;
  }

  const handle = { close: () => win.close("close") };
  current = { win, handle };
  unsubscribe = store.subscribe(() => render(), { except: QUIET_KINDS });
  win.show();
  await render();
  return handle;
}
