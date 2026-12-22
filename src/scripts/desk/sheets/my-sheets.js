// src/scripts/desk/sheets/my-sheets.js
//
// The sheet editor's list view (Audit 6, LG6-2, taken out of
// `createSheetEditor` as kind-menu.js was taken out of desk-page.js's
// `start()`), and the template chooser New sheet opens. It draws the list
// and acts on its rows; what the editor shows, and when, stays the editor's,
// handed in as `host`.
//
// - **Study's list** (`mySheetsList`: the Sheets place's pane, and All
//   sheets, `?sheets`) **chooses rows, then acts** (Featherboa's Phase 11e;
//   SITE-FEATHERBOA.md, "Select, then act"; NB-11; ../choose-rows.js). Its
//   rows are the kit's, as the Notebook's are, in one listbox: the sheets,
//   newest change first, then the reader's own templates as a group of it
//   under "Your templates" ("Save as template" is the editor's, E208). A
//   press chooses a row, and Enter or a double-click opens it (E286); Ctrl
//   (⌘), Shift, and Space choose more. While any are chosen, the head row's
//   "Import a sheet file" and "New sheet…" give their place to "3 chosen,"
//   Open (one), Duplicate (one sheet), Add to collection… (sheets, not templates), Delete…, and Clear,
//   each unavailable with its reason where it can't act
//   (desk-list-choice.mjs). Delete… asks above the rows and deletes them
//   all in one change, which one Ctrl+Z, or the bar's Undo, brings back.
// - **/sheets' own list**, a card a sheet with its buttons, went in
//   Featherboa's Phase 13, once the Sheets tour ran in Study (SH-40).
//
// The host:
//
// - `store`, `opCtx` and `idSuffix`, as the editor has them;
// - `say(text)`, the editor's live region;
// - `content`, the element the list is drawn in, which a problem is shown in;
// - `openSheet(id, options)`, `startFrom(template)` and `showList(options)`,
//   the editor's own, which a row's action ends in;
// - `onTour`, the host's way to start the Sheets tour (E63), or null: the
//   Sheets pane passes it (desk-page.js starts the tour in the list's place,
//   SH-40).
//
// Where the page can open a sheet file (Study's; sheet-file.js), the list's
// head has "Import sheet file" beside New sheet (SH-25, Phase 11d).
//
// It imports nothing of the editor's, which keeps the editor out of an
// import cycle (LG8-6).

import { canEdit } from "../../../lib/desk-records.mjs";
import { duplicateSheet, sheetTooBig } from "../../../lib/desk-sheets.mjs";
import { TEMPLATES } from "../../../lib/desk-sheet-templates.mjs";
import { focusAfter } from "../../../lib/desk-choose.mjs";
import { SHEET_COMMANDS, listDeleteWords, sheetCommandsFor } from "../../../lib/desk-list-choice.mjs";
import { sheetName, sortSheets } from "../../../lib/desk-sheet-passages.mjs";
import { askDelete, choiceBar, chooseRows } from "../choose-rows.js";
import { buttons, describe, make } from "../dom.js";
import { dateWords } from "../desk-text.js";
import { canImportFile, IMPORT_HINT, IMPORT_LABEL, importSheetFile } from "./sheet-file.js";

const button = buttons("desk-sheet__btn");

/**
 * The list of templates New sheet opens in place (M9). Hidden until asked
 * for; the first choice takes focus when it opens, and the opener (which
 * reads "Cancel" while it is open) or Escape closes it and puts focus back on
 * New sheet (`opener`). There is no second Cancel inside the list. `mine` is the
 * reader's own templates, offered after the built-in ones, and `onPick` is
 * handed a built-in template's id or one of those records.
 */
export function templateChooser({ opener, mine = [], idSuffix, onPick }) {
  // The opener says what pressing it does now (E121; BVJ, 2026-11-12): its
  // own name while the chooser is shut, "Cancel" while it is open, and the
  // ordinary control's white look then, not the primary green. Every way the
  // chooser opens or closes comes through here, so the button can't fall out
  // of step. Its text changes in place, so it keeps focus.
  const shutName = opener.textContent;
  const showState = (open) => {
    opener.textContent = open ? "Cancel" : shutName;
    opener.classList.toggle("desk-sheet__btn--primary", !open);
    opener.classList.toggle("desk-sheet__btn--tinted", open);
    opener.setAttribute("aria-expanded", String(open));
  };
  const box = make("div", "desk-sheet__passage-form desk-sheet__templates");
  box.id = `deskSheetTemplates-${idSuffix}`;
  box.hidden = true;
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", "Templates to start from");
  const ul = make("ul", "desk-sheet__from-list");
  for (const t of TEMPLATES) {
    const li = make("li");
    const b = button("", "desk-sheet__from-item desk-sheet__choice");
    b.append(make("span", "desk-sheet__choice-name", t.name), make("span", "desk-sheet__from-words", t.description));
    b.addEventListener("click", () => choose(t.id));
    li.append(b);
    ul.append(li);
  }
  // The reader's own, after the built-in seven, under a heading of their own.
  let own = null;
  if (mine.length) {
    own = make("div", "desk-sheet__own-templates");
    const h = make("p", "desk-sheet__own-head", "Your templates");
    h.id = `deskSheetOwnHead-${idSuffix}`;
    const oul = make("ul", "desk-sheet__from-list");
    oul.setAttribute("aria-labelledby", h.id);
    for (const t of mine) {
      const li = make("li");
      const b = button("", "desk-sheet__from-item desk-sheet__choice");
      const parts = t.modules?.length ?? 0;
      b.append(
        make("span", "desk-sheet__choice-name", sheetName(t)),
        make("span", "desk-sheet__from-words", `${parts} ${parts === 1 ? "part" : "parts"}${t.modified ? `, changed ${dateWords(t.modified)}` : ""}`),
      );
      if (!canEdit(t)) b.disabled = true;
      b.addEventListener("click", () => choose(t));
      li.append(b);
      oul.append(li);
    }
    own.append(h, oul);
  }
  const close = () => {
    box.hidden = true;
    showState(false);
    opener.focus();
  };
  // A template picked shuts the chooser too, before its host takes over the view.
  const choose = (value) => {
    box.hidden = true;
    showState(false);
    onPick(value);
  };
  // The chooser has no Cancel of its own (E218; BVJ, 2026-11-21): the opener
  // above it already reads "Cancel" while it is open, and Escape closes it.
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    close();
  });
  box.append(ul, ...(own ? [own] : []));
  box.toggle = () => {
    if (box.hidden) {
      box.hidden = false;
      showState(true);
      box.querySelector("button")?.focus();
    } else {
      close();
    }
  };
  // Put away where focus is elsewhere: rows chosen in Study's list take its opener's place.
  box.shut = () => {
    if (box.hidden) return;
    box.hidden = true;
    showState(false);
  };
  showState(false);
  return box;
}

/**
 * Study's list view: "Sheets" with New sheet and its chooser, then one
 * listbox of the reader's sheets, newest change first, and their own
 * templates as a group of it under "Your templates." A press chooses a
 * row, Enter or a double-click opens it; Ctrl (⌘), Shift, and Space choose more, and while any
 * are chosen the head row holds what can be done with them (this file's
 * header). `sheets` and `mine` are the reader's sheets and own templates,
 * already told apart. Returns the list, its chooser, and its heading, which
 * takes focus when nothing else should.
 */
export function mySheetsList(host, { sheets, mine }) {
  const list = make("div", "desk-sheet__list desk-lists");
  const head = make("div", "desk-sheet__list-head desk-lists__head");
  const heading = make("h3", "desk-sheet__list-title", "Sheets");
  heading.id = `deskSheetsTitle-${host.idSuffix}`;
  heading.tabIndex = -1;
  const fresh = button("New sheet…", "desk-sheet__btn desk-sheet__btn--primary");
  fresh.setAttribute("aria-expanded", "false");
  fresh.dataset.focusKey = "new-sheet";
  const chooser = templateChooser({ opener: fresh, mine, idSuffix: host.idSuffix, onPick: host.startFrom });
  fresh.setAttribute("aria-controls", chooser.id);
  fresh.addEventListener("click", () => chooser.toggle());
  const acts = make("span", "desk-sheet__list-acts");
  // A sheet file someone sent (SH-25) opens as their link would, in Study's
  // shared place; what was wrong with one shows under the head.
  if (canImportFile()) {
    const file = button(IMPORT_LABEL, "desk-sheet__btn desk-sheet__btn--tinted");
    file.dataset.focusKey = "import-file";
    file.addEventListener("click", () => importSheetFile({ problem: (text) => listProblem(host, text) }));
    acts.append(file, describe(file, IMPORT_HINT));
  }
  acts.append(fresh);

  const sorted = sortSheets(sheets);
  const records = [...sorted, ...mine];
  const byId = new Map(records.map((r) => [r.id, r]));
  const order = records.map((r) => r.id);
  const chosen = () => rows.choice.chosen.map((id) => byId.get(id)).filter(Boolean);
  let writing = false; // Duplicate's write is under way
  let asking = false; // Delete…'s question is open

  // Rows chosen: the head row's own buttons give their place to what can be done with them.
  const bar = choiceBar({
    id: `deskSheetsWhy-${host.idSuffix}`,
    commands: SHEET_COMMANDS,
    onRun: (key, trigger) => run(key, trigger),
    onAll: () => {
      rows.all();
      rows.refocus();
    },
    onClear: () => {
      rows.clear();
      rows.refocus();
    },
  });
  const ask = make("div", "desk-lists__ask");
  ask.hidden = true;
  head.append(heading, acts, bar.el, bar.live);
  list.append(head, chooser);
  if (!sheets.length) {
    list.append(make("p", "desk-sheet__empty", "A sheet gathers passages and your own words into a handout for a study, a class, or a sermon. Start one with “New sheet…,” then add passages from a LIT tab’s verse numbers or by selecting words."));
  }
  const box = make("div", "desk-nb__list desk-lists__rows");
  box.setAttribute("role", "listbox");
  box.setAttribute("aria-multiselectable", "true");
  box.setAttribute("aria-labelledby", heading.id);
  for (const s of sorted) box.append(listRow(s, sheetMeta(s)));
  if (mine.length) box.append(templatesGroup(host, mine));
  if (records.length) list.append(ask, box);
  // The standing way into the Sheets tour (E63): a quiet link at the foot,
  // since Study's Help starts Study's own tour and has no line for this one.
  if (host.onTour) {
    const line = make("p", "desk-sheet__tour-line");
    const tour = button("Take the Sheets tour", "desk-sheet__tour");
    tour.addEventListener("click", () => host.onTour());
    line.append(tour);
    list.append(line);
  }

  const rows = chooseRows({
    list: box,
    // Enter or a double-click opens the row, as Open does (E286).
    open: (id) => {
      if (!byId.has(id)) return false;
      host.openSheet(id, { focusTitle: true });
      return true;
    },
    onChange: (choice) => {
      const n = choice.chosen.length;
      acts.hidden = n > 0;
      if (n) chooser.shut();
      bar.draw(sheetCommandsFor(chosen()), n, order.length);
    },
    // The Delete key asks Delete… of what is chosen (E275).
    remove: (row) => bar.run("delete", row),
  });
  rows.setOrder(order);
  rows.draw();
  // "New sheet…" asked for while rows are chosen (the title row's New…): the
  // choice goes, and the button is back to open its templates.
  const open = chooser.toggle;
  chooser.toggle = () => {
    if (rows.choice.chosen.length) rows.clear();
    open();
  };

  function run(key, trigger) {
    const these = chosen();
    if (!these.length) return;
    if (key === "open") host.openSheet(these[0].id, { focusTitle: true });
    else if (key === "duplicate") duplicateChosen(these[0], trigger);
    else if (key === "collect") collect(these, trigger);
    else if (key === "delete") askDeleteHere(these, trigger);
  }

  /** Duplicate the one sheet chosen, and open the copy; unavailable while its write runs (NB8-8). */
  async function duplicateChosen(s, trigger) {
    if (writing) return;
    writing = true;
    trigger.setAttribute("aria-disabled", "true");
    try {
      await duplicate(host, s);
    } finally {
      writing = false;
      if (trigger.isConnected) rows.draw();
    }
  }

  /** Add to collection…: the pick window over the sheets chosen (add-records.js), loaded when pressed. */
  async function collect(these, trigger) {
    const at = trigger.getBoundingClientRect();
    try {
      const { openAddRecords } = await import("../collections/add-records.js");
      await openAddRecords({ store: host.store, ctx: host.opCtx, recordIds: these.map((r) => r.id), near: { left: at.left, top: at.bottom + 8 }, back: () => trigger });
    } catch (err) {
      console.error("Study: couldn’t open Add to collection", err);
      listProblem(host, "The collections couldn’t be read just now. Try again in a moment.");
    }
  }

  /** Delete…, asked just above the first row chosen (E275); focus then goes to the next row not chosen, else the one before, else New sheet. */
  function askDeleteHere(these, trigger) {
    if (asking) return;
    asking = true;
    const after = focusAfter(order, these.map((r) => r.id));
    askDelete({
      slot: ask,
      list: box,
      home: (slot) => box.before(slot),
      store: host.store,
      ctx: host.opCtx,
      records: these,
      words: listDeleteWords(these),
      onCancel: () => {
        asking = false;
        if (trigger.isConnected) trigger.focus();
      },
      onDone: () => {
        asking = false;
        host.showList({ focus: after ? `open-${after}` : "new-sheet" });
      },
    });
  }

  return { list, chooser, heading };
}

/** A sheet's small line: its subtitle, the template an untitled one came from, its passages, and when it changed. */
function sheetMeta(s) {
  const passages = s.modules?.filter((m) => m?.type === "passage").length ?? 0;
  // An untitled sheet names its template, so two can be told apart (SH6-7).
  const from = s.title?.trim() ? null : TEMPLATES.find((t) => t.id === s.template && t.id !== "blank")?.name;
  return [s.subtitle, from, `${passages} ${passages === 1 ? "passage" : "passages"}`, s.modified ? `changed ${dateWords(s.modified)}` : ""].filter(Boolean).join(" · ");
}

/** A template's small line: its parts and when it changed. */
function templateMeta(t) {
  const parts = t.modules?.length ?? 0;
  return [`${parts} ${parts === 1 ? "part" : "parts"}`, t.modified ? `changed ${dateWords(t.modified)}` : ""].filter(Boolean).join(" · ");
}

/**
 * One row of Study's list, the kit's row as the Notebook's are: the name as
 * the reader wrote it, then its small line. Its focus key is the one a sheet
 * left gives back (`open-<id>`, the editor's `toList`).
 */
function listRow(r, line) {
  const node = make("div", "kit-row desk-nb__row desk-lists__row");
  node.setAttribute("role", "option");
  node.dataset.key = r.id;
  node.dataset.focusKey = `open-${r.id}`;
  node.tabIndex = -1;
  node.setAttribute("aria-selected", "false");
  node.append(make("p", "desk-nb__words desk-lists__name", sheetName(r)), make("div", "desk-nb__line", line));
  return node;
}

/** The reader's own templates, a group of the list under "Your templates," as the Notebook's chapters are. */
function templatesGroup(host, mine) {
  const section = make("div", "desk-nb__section");
  section.setAttribute("role", "presentation");
  const title = make("div", "desk-nb__heading", "Your templates");
  title.id = `deskSheetsOwn-${host.idSuffix}`;
  title.setAttribute("role", "presentation");
  const group = make("div", "desk-nb__group");
  group.setAttribute("role", "group");
  group.setAttribute("aria-labelledby", title.id);
  for (const t of mine) group.append(listRow(t, templateMeta(t)));
  section.append(title, group);
  return section;
}

/** Duplicate one of the reader's sheets (Audit 2, decision 12) and open the copy. */
async function duplicate(host, source) {
  // The copy is made from the sheet as stored now, which another tab may have changed.
  let current = source;
  let copy = null;
  try {
    current = (await host.store.get(source.id)) ?? source;
    copy = duplicateSheet(current, host.opCtx());
    await host.store.save(copy);
  } catch (err) {
    console.error("Study: couldn't duplicate a sheet", err);
    const text = sheetTooBig(err)
      ? "That sheet is too big to duplicate."
      : "The sheet couldn’t be duplicated in this browser. Try again in a moment.";
    listProblem(host, text);
    return;
  }
  host.say(`Duplicated ${sheetName(current)}.`);
  await host.openSheet(copy.id, { focusTitle: true });
}

/**
 * A problem with the list's own actions, shown under its heading as well as
 * heard (CP-13).
 */
export function listProblem(host, text) {
  const head = host.content.querySelector(".desk-sheet__list-head");
  if (head) {
    head.parentElement.querySelector(".desk-sheet__made-not")?.remove();
    head.after(make("p", "desk-sheet__status desk-sheet__made-not", text));
  }
  host.say(text);
}
