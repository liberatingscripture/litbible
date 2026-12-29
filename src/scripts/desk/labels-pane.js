// src/scripts/desk/labels-pane.js
//
// Study's page of labels (E338; BVJ, 2026-12-29: “build the Labels row in the
// sidebar”), the Labels place's one pane (`/study/?labels`; place-pane.js puts
// `el` in the scroller). It took the place of the Manage labels window (D13,
// step 5; SD-50), so a label is made, renamed, and deleted here, and all that
// carry one go to a collection from here. Its words and plans are
// desk-label-list.mjs's; labels go on saved passages and saved footnotes alone
// (E149, E324).
//
// It is drawn and works as the list of collections does (collections/
// collection-list.js): the title and one filled "New label…" share a row, its
// form opens in place under them (`formUnderButton`), and the labels are one
// listbox of the kit's rows, by name, each with what it is on ("4 saved
// passages, 1 saved footnote"). A press chooses a label, Ctrl (⌘), Shift, and
// Space choose more, and while any are chosen the row's end holds the commands
// (choose-rows.js):
//
// - **Open** (Enter, or a double-click): the Notebook's place with only what
//   carries the label (`openLabel`, desk-page.js's), where Label ▾ says so and
//   lets it go. Back returns here.
// - **Rename…**: the name window, as a collection's.
// - **Add all to collection…**: every saved passage, or every saved footnote,
//   with the label, through the pick window with decision 23's two choices,
//   the ones that have it now or those and any labeled later (add-records.js,
//   `openAddLabel`). A label on both kinds asks which in a small menu, since
//   each is a rule of its own (E324's part C).
// - **Delete…**: asked in place just above the row, once for all chosen, and
//   offered back by the undo bar. A label a collection's rule uses asks
//   whether to keep what the rule holds.
//
// Every write plans over the notebook as its transaction reads it (DI-9), so
// another tab's change is never overwritten, and Ctrl+Z takes any of them
// back. The rows are drawn again only when what they say has changed, focus
// kept on its row; a change heard while Delete… asks waits for the answer.
// A reader's words go on the page as text, never as HTML.

import { focusAfter } from "../../lib/desk-choose.mjs";
import { LABEL_COMMANDS, kindWords, labelCommandsFor, labelDeleteWords, labelLine, labelUses, planDeleteLabels, usesOf } from "../../lib/desk-label-list.mjs";
import { liveLabels, planCreateLabel, planRenameLabel } from "../../lib/desk-labels.mjs";
import { DELETE_FAILED } from "../../lib/desk-list-choice.mjs";
import { planWrite, QUIET_KINDS } from "../../lib/desk-store-core.mjs";
import { openAskInPlace, placeAsk } from "./ask-in-place.js";
import { openButtonMenu } from "./button-menu.js";
import { choiceBar, chooseRows } from "./choose-rows.js";
import { openAddLabel } from "./collections/add-records.js";
import { formUnderButton, openNameWindow } from "./collections/name-window.js";
import { make } from "./dom.js";
import { newTabMark } from "./glyphs.js";
import { undoEntry } from "./history.js";
import { showUndo } from "./undo-bar.js";

const BASE = String(import.meta.env?.BASE_URL || "/").replace(/\/?$/, "/");

const NO_NOTEBOOK =
  "This browser isn’t letting the site keep a Notebook, so labels can’t be saved here. Private windows sometimes don’t. Open the site in a regular window to keep labels.";
const UNREAD = "Your labels couldn’t be read just now. Try again in a moment.";
const INTRO =
  "Labels are your own words for sorting your saved passages and saved footnotes, such as a class, a season, or a theme. Make one here with “New label…,” or with “Label…” on anything you’ve saved.";

// What a label that couldn't be made or renamed says, under its field.
const MESSAGES = {
  empty: "Type a name first.",
  duplicate: "You already have a label with that name.",
  readonly: "That label was saved by a newer version, so it can’t be changed here.",
  missing: "That label isn’t in the Notebook any more.",
  failed: "That couldn’t be saved in this browser, so nothing changed. Try again.",
};

const NAME = { key: "name", label: "Name", maxLength: 60 };
const GAP = 8;
let seq = 0;

/**
 * @param {{ store: object | null, ctx: () => object, announce?: (message: string) => void,
 *   openLabel?: (id: string) => void }} options
 *   `openLabel` shows the Notebook with only what carries that label.
 * @returns {{ el: HTMLElement, destroy: () => void }}
 */
export function createLabelsPane({ store, ctx, announce = () => {}, openLabel = () => {} }) {
  const el = make("div", "desk-label-list");
  if (!store) {
    el.append(make("p", "desk-pane__later", NO_NOTEBOOK));
    return { el, destroy() {} };
  }
  const n = ++seq;

  /* ── The page ── */
  const head = make("div", "desk-sheet__list-head desk-lists__head");
  const title = make("h3", "desk-sheet__list-title", "Labels");
  title.id = `deskLabelListTitle${n}`;
  const acts = make("span", "desk-sheet__list-acts");
  const fresh = make("button", "desk-sheet__btn desk-sheet__btn--primary", "New label…");
  fresh.type = "button";
  acts.append(fresh);
  const bar = choiceBar({
    id: `deskLabelListWhy${n}`,
    commands: LABEL_COMMANDS,
    onRun: run,
    onAll: () => {
      rows.all();
      rows.refocus();
    },
    onClear: () => {
      rows.clear();
      rows.refocus();
    },
  });
  head.append(title, acts, bar.el, bar.live);

  const form = formUnderButton({
    id: `deskLabelNew${n}`,
    opener: fresh,
    name: "New label",
    submit: "Create",
    fields: [NAME],
    state: { open: false, name: "" },
    onSubmit: async ({ name }, putAway) => {
      const done = await writeOver((records) => planCreateLabel(records, name, ctx()));
      if (!done.ok) return MESSAGES[done.reason];
      putAway();
      announce(`Label “${done.label.name}” added.`);
      await refresh();
      // The list is by name, so focus shows where the new one went.
      rows.focusRow(done.label.id);
      return null;
    },
  });
  fresh.addEventListener("click", () => form.toggle());

  const empty = make("div");
  empty.hidden = true;
  const help = make("a", null, "How labels work");
  help.href = `${BASE}help/#labels`;
  help.target = "_blank";
  help.rel = "noopener noreferrer";
  help.append(newTabMark(), make("span", "sr-only", " (opens in a new tab)"));
  empty.append(make("p", "desk-np__intro", INTRO), make("p", null, help));

  const ask = make("div", "desk-lists__ask");
  ask.hidden = true;
  const box = make("div", "desk-nb__list desk-lists__rows");
  box.setAttribute("role", "listbox");
  box.setAttribute("aria-multiselectable", "true");
  box.setAttribute("aria-labelledby", title.id);
  box.hidden = true;
  const askHome = (slot) => box.before(slot);
  el.append(head, form, empty, ask, box);

  /* ── State ── */
  let records = [];
  let uses = new Map();
  let byId = new Map();
  let order = [];
  let drawn = null; // what the rows say, so a change elsewhere in the notebook redraws none
  let asking = false;
  let held = false; // a change heard while Delete… asks
  let readSeq = 0;
  let gone = false;
  let menu = null;
  let renaming = null;

  const rows = chooseRows({
    list: box,
    open: (id) => {
      if (!byId.has(id)) return false;
      openLabel(id);
      return true;
    },
    onChange: (choice) => {
      const count = choice.chosen.length;
      acts.hidden = count > 0;
      if (count) form.shut();
      menu?.close(false);
      const chosen = chosenLabels();
      bar.draw(labelCommandsFor(chosen, uses), count, order.length);
      // A label on both kinds opens a menu first.
      bar.button("collect").setAttribute("aria-haspopup", count === 1 && usesOf(uses, chosen[0].id).length > 1 ? "menu" : "dialog");
    },
    // The Delete key asks Delete… of what is chosen (E275).
    remove: (row) => bar.run("delete", row),
  });
  function chosenLabels() {
    return rows.choice.chosen.map((id) => byId.get(id)).filter(Boolean);
  }

  /* ── Reading and drawing ── */
  async function refresh() {
    if (asking) {
      held = true;
      return;
    }
    const mine = ++readSeq;
    let read;
    try {
      read = await store.all();
    } catch (err) {
      console.error("Study: the labels didn't read", err);
      // What is drawn stays; the next change heard reads again.
      if (!gone && mine === readSeq && drawn === null) el.append(make("p", "desk-pane__later", UNREAD));
      return;
    }
    if (gone || mine !== readSeq || asking) return;
    records = read;
    draw();
  }

  function draw() {
    el.querySelector(":scope > .desk-pane__later")?.remove();
    const labels = liveLabels(records);
    uses = labelUses(records);
    byId = new Map(labels.map((l) => [l.id, l]));
    order = labels.map((l) => l.id);
    const says = JSON.stringify(labels.map((l) => [l.id, l.name, labelLine(uses, l.id)]));
    if (says === drawn) return;
    drawn = says;
    const had = box.contains(document.activeElement);
    box.replaceChildren(...labels.map(rowFor));
    box.hidden = !labels.length;
    empty.hidden = labels.length > 0;
    rows.setOrder(order);
    rows.draw();
    if (had) rows.refocus();
  }

  function rowFor(label) {
    const node = make("div", "kit-row desk-nb__row desk-lists__row");
    node.setAttribute("role", "option");
    node.dataset.key = label.id;
    node.tabIndex = -1;
    node.setAttribute("aria-selected", "false");
    node.append(make("p", "desk-nb__words desk-lists__name", label.name), make("div", "desk-nb__line", labelLine(uses, label.id)));
    return node;
  }

  /* ── The commands ── */
  function run(key, trigger) {
    const chosen = chosenLabels();
    if (!chosen.length) return;
    if (key === "open") openLabel(chosen[0].id);
    else if (key === "rename") rename(chosen[0], trigger);
    else if (key === "collect") collect(chosen[0], trigger);
    else if (key === "delete") askDelete(chosen, trigger);
  }

  /** Where a window a command opens goes: under its button. */
  const under = (trigger) => {
    const at = trigger.getBoundingClientRect();
    return { left: at.left, top: at.bottom + GAP };
  };

  function rename(label, trigger) {
    renaming = openNameWindow({
      heading: "Label",
      title: "Rename label",
      submit: "Save",
      fields: [{ ...NAME, value: label.name }],
      near: under(trigger),
      back: () => trigger,
      onSubmit: async ({ name }) => {
        const done = await writeOver((all) => planRenameLabel(all, label.id, name, ctx()));
        if (!done.ok) return MESSAGES[done.reason];
        announce(`Label renamed to “${done.label.name}.”`);
        await refresh();
        return null;
      },
    });
  }

  function collect(label, trigger) {
    const kinds = usesOf(uses, label.id);
    const add = (kind) =>
      openAddLabel({
        store,
        ctx,
        label: { id: label.id, name: label.name },
        count: uses.get(label.id)?.[kind] ?? 0,
        kind,
        near: under(trigger),
        back: () => trigger,
      });
    if (kinds.length === 1) {
      add(kinds[0][0]);
      return;
    }
    menu = openButtonMenu({
      button: trigger,
      id: `deskLabelListAdd${n}`,
      label: "Add all to collection",
      items: kinds.map(([kind]) => ({ label: `Add all ${kindWords(kind)} labeled ${label.name}…`, type: kind, popup: "dialog" })),
      onPick: add,
      onClose: (close) => {
        if (menu?.close === close) menu = null;
      },
    });
  }

  /** Delete…, asked just above the first row chosen (E275); focus then goes to the next label not chosen, else the one before, else New label…. */
  function askDelete(labels, trigger) {
    if (asking) return;
    const ids = labels.map((l) => l.id);
    const words = labelDeleteWords(records, labels);
    const after = focusAfter(order, ids);
    asking = true;
    const close = () => {
      asking = false;
      ask.replaceChildren();
      ask.hidden = true;
      askHome(ask);
    };
    const remove = (keep) => async () => {
      const done = await writeOver((all) => planDeleteLabels(all, ids, { keep }, ctx()));
      if (!done.ok) return done.reason === "failed" ? DELETE_FAILED : MESSAGES[done.reason];
      // Read before anything else can write: the bar's Undo takes back exactly this change (history.js).
      const entry = store.lastEntry();
      showUndo(done.said, () => undoEntry(entry));
      return true;
    };
    ask.hidden = false;
    placeAsk(ask, box, askHome);
    openAskInPlace({
      slot: ask,
      question: words.question,
      confirm: "Delete",
      failed: DELETE_FAILED,
      onConfirm: remove(false),
      answers: words.answers?.map((a) => ({ label: a.label, run: remove(a.keep) })) ?? null,
      onCancel: () => {
        close();
        if (trigger.isConnected) trigger.focus();
        if (held) refresh();
        held = false;
      },
      onDone: async () => {
        close();
        held = false;
        await refresh();
        if (gone) return;
        if (after && byId.has(after)) rows.focusRow(after);
        else fresh.focus();
      },
    });
  }

  /**
   * Plan a change over the notebook as it is, and write it, in one transaction
   * (DI-9). `make` takes every record and returns a result with `ok` and a
   * `plan`; one that isn't `ok`, or whose plan is empty, writes nothing.
   * Resolves to what `make` returned, or `{ ok: false, reason: "failed" }`.
   */
  async function writeOver(makePlan) {
    let made;
    try {
      await store.change(async ({ all }) => {
        made = makePlan(await all());
        return made.ok && (made.plan.put.length || made.plan.remove.length) ? planWrite(made.plan) : null;
      });
    } catch (err) {
      // The transaction aborted: nothing was written, and the reader is told (GF8a-2).
      console.error("Study: the labels weren't written", err);
      return { ok: false, reason: "failed" };
    }
    return made;
  }

  const unsubscribe = store.subscribe(() => refresh(), { except: QUIET_KINDS });
  refresh();

  return {
    el,
    destroy() {
      gone = true;
      if (typeof unsubscribe === "function") unsubscribe();
      menu?.close(false);
      if (renaming?.isOpen()) renaming.close("page");
    },
  };
}
