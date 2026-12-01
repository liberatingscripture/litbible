// src/scripts/desk/labels-ui.js
//
// The "Label…" popover (STUDY-DESK.md, M8; "Labels…" until Featherboa's
// Checkpoint B): a checkbox for each of the
// reader's labels and a field to make a new one that goes straight onto the
// record. A bookmark's own row opens it for that bookmark, and the Notebook's
// Label… (Featherboa's Phase 10, NB-09) for every bookmark chosen: a box is
// checked when the label is on all of them, mixed when on some, and checking
// or clearing it puts the label on them all or takes it off them all. It is a
// floating panel (lit-panel.js), so Escape and an outside click close it and
// focus goes back to the button that opened it.
//
// Every change is one store.change of a plan from src/lib/desk-labels.mjs, so
// Ctrl+Z takes it back; there is no undo bar for it, as ticking a box is too
// small to announce twice. The list is redrawn from the notebook whenever it
// changes (another tab, an undo), and the records are read fresh before each
// write, so a stale popover can't overwrite a newer edit.

import { icon } from "../../lib/icons.mjs";
import { labelIds, labelState, liveLabels, planNewLabelOnAll, planSetLabelOnAll } from "../../lib/desk-labels.mjs";
import { kindName, planWrite } from "../../lib/desk-store-core.mjs";
import { closePanel, showPanel } from "../lit-panel.js";

let seq = 0;

const MESSAGES = {
  empty: "Type a name first.",
  readonly: "This item was saved by a newer version, so it can’t take labels here.",
  missing: "That item isn’t in the notebook any more.",
};

/** What a write that left some records alone says. */
const someRefused = (n) => `${n === 1 ? "One was" : `${n} were`} saved by a newer version, so ${n === 1 ? "it" : "they"} kept ${n === 1 ? "its" : "their"} labels.`;

/**
 * @param {object} options
 * @param {Element} options.trigger the button the popover opens beside
 * @param {object} options.store
 * @param {() => object} options.ctx
 * @param {string} [options.recordId] the record the labels are for
 * @param {string[]} [options.recordIds] or the records, every one taking what is ticked
 * @param {string} [options.name] what to call it in the popover ("note on Romans 8:3", "3 bookmarks")
 * @returns {Promise<HTMLElement>} the panel
 */
export async function openLabelsPopover({ trigger, store, ctx, recordId = null, recordIds = null, name = "" }) {
  const ids = recordIds?.length ? [...recordIds] : [recordId];
  const n = ++seq;
  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", `deskLabelsTitle${n}`);
  panel.tabIndex = -1;
  panel.classList.add("lit-panel--menu", "desk-labels");
  panel.innerHTML = `
    <div class="lit-panel__header">
      <p class="lit-panel__heading" id="deskLabelsTitle${n}">Labels</p>
      <button type="button" class="lit-panel__close" aria-label="Close">${icon("close")}</button>
    </div>
    ${name ? `<p class="desk-labels__for"></p>` : ""}
    <ul class="desk-labels__list"></ul>
    <p class="desk-labels__none" hidden>No labels yet. Make one below.</p>
    <form class="desk-labels__new">
      <label class="sr-only" for="deskLabelsNew${n}">New label</label>
      <input class="desk-labels__input" id="deskLabelsNew${n}" type="text" maxlength="60" placeholder="New label" autocomplete="off" />
      <button type="submit" class="desk-labels__add">Add</button>
    </form>
    <p class="desk-labels__error" role="alert" hidden></p>`;
  if (name) panel.querySelector(".desk-labels__for").textContent = name;

  const list = panel.querySelector(".desk-labels__list");
  const none = panel.querySelector(".desk-labels__none");
  const input = panel.querySelector(".desk-labels__input");
  const error = panel.querySelector(".desk-labels__error");
  const say = (message) => {
    error.hidden = !message;
    error.textContent = message ?? "";
  };

  // No labels yet: focus goes to the New label field instead of the panel, so
  // the first label typed isn't lost (E206).
  let none0 = false;

  async function draw() {
    const records = await store.all();
    if (!ids.some((id) => records.some((r) => r.id === id))) return closePanel();
    const labels = liveLabels(records);
    none0 = labels.length === 0;
    const focused = list.contains(document.activeElement) ? document.activeElement.dataset.labelId : null;
    none.hidden = labels.length > 0;
    list.hidden = labels.length === 0;
    list.replaceChildren(
      ...labels.map((l) => {
        const li = document.createElement("li");
        const row = document.createElement("label");
        row.className = "desk-setting desk-labels__row";
        const box = document.createElement("input");
        box.type = "checkbox";
        box.className = "desk-setting__input";
        // On all of them, on some (a mixed box: checking it puts it on the rest), or on none.
        const state = labelState(records, ids, l.id);
        box.checked = state === "all";
        box.indeterminate = state === "some";
        box.dataset.labelId = l.id;
        const text = document.createElement("span");
        text.className = "desk-setting__label";
        text.textContent = l.name;
        row.append(box, text);
        li.append(row);
        const of = labelIds(records, l.id);
        box.addEventListener("change", () => toggle(l.id, box, of, state));
        return li;
      }),
    );
    if (focused) list.querySelector(`[data-label-id="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  }

  async function toggle(labelId, box, of, was) {
    say(null);
    const on = box.checked;
    const back = () => {
      box.checked = was === "all";
      box.indeterminate = was === "some";
    };
    let done;
    try {
      // Read and written together, so another tab's edit isn't overwritten (DI-9).
      await store.change(async ({ all }) => {
        done = planSetLabelOnAll(await all(), ids, labelId, on, ctx(), of);
        return done.ok ? planWrite(done.plan) : null;
      });
      if (!done.ok) {
        back();
        return say(MESSAGES[done.reason] ?? "That couldn’t be changed. Close this and try again.");
      }
      if (done.refused) say(someRefused(done.refused));
    } catch (err) {
      console.error("Study: the label wasn’t changed", err);
      back();
      say("That couldn’t be saved in this browser, so nothing changed. Try again.");
    }
  }

  panel.querySelector(".desk-labels__new").addEventListener("submit", async (e) => {
    e.preventDefault();
    say(null);
    let done;
    try {
      await store.change(async ({ all }) => {
        done = planNewLabelOnAll(await all(), ids, input.value, ctx());
        return done.ok ? planWrite(done.plan) : null;
      });
      if (!done.ok && done.reason === "missing") return closePanel();
      if (!done.ok) return say(MESSAGES[done.reason] ?? "That couldn’t be added. Close this and try again.");
      input.value = "";
      input.focus({ preventScroll: true });
      if (done.refused) say(someRefused(done.refused));
    } catch (err) {
      console.error("Study: the label wasn’t added", err);
      say("The label couldn’t be saved in this browser. Its name is still in the field: try again.");
    }
  });
  panel.querySelector(".lit-panel__close").addEventListener("click", closePanel);

  const off = store.subscribe(() => draw());
  // Drawn before it is placed, so the popover is its full height when it finds room.
  await draw();
  showPanel(trigger, panel, {
    restoreFocus: trigger,
    sheet: false,
    onClose: off,
    extra: { kind: "labels", labelsFor: ids[0] },
  });
  if (none0) input.focus({ preventScroll: true });
  else panel.focus({ preventScroll: true });
  return panel;
}

/** What the popover calls a record: "note on Romans 8:3". */
export function labelsSubject(record, reference) {
  return `${kindName(record.kind).toLowerCase()}${reference ? ` on ${reference}` : ""}`;
}
