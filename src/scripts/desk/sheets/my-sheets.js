// src/scripts/desk/sheets/my-sheets.js
//
// The sheet editor's list view (Audit 6, LG6-2, taken out of
// `createSheetEditor` as kind-menu.js was taken out of desk-page.js's
// `start()`): "My sheets" with each sheet's Duplicate, Collections… and
// Delete (and Edit on /sheets/), the reader's own templates under it ("My
// templates"; "Save as template" is the editor's, E208), and the
// template chooser New sheet opens, which /sheets/ uses too. It draws the
// list and acts on its rows; what the editor shows, and when, stays the
// editor's, handed in as `host`. /sheets/'s own list draws its rows with
// `sheetRow` and `ownTemplatesList` too (through sheet-page-list.js), so a
// sheet has the same actions on the page as in a Sheets pane. The host:
//
// - `store`, `opCtx` and `idSuffix`, as the editor has them;
// - `say(text)`, the editor's live region;
// - `content`, the element the list is drawn in, which a problem is shown in;
// - `openSheet(id, options)`, `startFrom(template)` and `showList(options)`,
//   the editor's own, which a row's action ends in;
// - `onTour`, the host's way to start the Sheets tour (E63), or null: the
//   Sheets pane passes it, and /sheets/' editor doesn't;
// - `sheetHref(record)`, optional: where a row's name links to. /sheets/
//   passes it, so a row is a link (a sheet's versions, a template's editor)
//   rather than a button calling `openSheet`, and a sheet's row gains an
//   Edit button, which calls `openSheet` (E208);
// - `headingTag`, optional: "My templates"' heading, "h3" unless given.
//
// Where the page can open a sheet file (Study's; sheet-file.js), the list's
// head has "Import a sheet file" beside New sheet (SH-25, Phase 11d).
//
// It imports nothing of the editor's, so /sheets/ can load it to draw its
// list without the editor (the page loads it by import(), with the history).

import { canEdit } from "../../../lib/desk-records.mjs";
import { duplicateSheet, isOwnTemplate, sheetTooBig } from "../../../lib/desk-sheets.mjs";
import { TEMPLATES } from "../../../lib/desk-sheet-templates.mjs";
import { sheetName, sortSheets } from "../../../lib/desk-sheet-passages.mjs";
import { undoEntry } from "../history.js";
import { showUndo } from "../undo-bar.js";
import { busy, isBusy } from "../focus-keep.js";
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
 * handed a built-in template's id or one of those records. /sheets/ shows it
 * too, under its own "New sheet…" (S12, part 1, step 2).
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
  showState(false);
  return box;
}

/**
 * The list view: "My sheets" with New sheet and its chooser, a row per sheet,
 * and "My templates" when the reader has any. `sheets` and `mine` are the
 * reader's sheets and own templates, already told apart. Returns the list,
 * its chooser, and its heading, which takes focus when nothing else should.
 */
export function mySheetsList(host, { sheets, mine }) {
  const list = make("div", "desk-sheet__list");
  const head = make("div", "desk-sheet__list-head");
  const heading = make("h3", "desk-sheet__list-title", "Sheets");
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
    const file = button(IMPORT_LABEL);
    file.dataset.focusKey = "import-file";
    file.addEventListener("click", () => importSheetFile({ problem: (text) => listProblem(host, text) }));
    acts.append(file, describe(file, IMPORT_HINT));
  }
  acts.append(fresh);
  head.append(heading, acts);
  list.append(head, chooser);
  if (!sheets.length) {
    list.append(make("p", "desk-sheet__empty", "A sheet gathers passages and your own words into a handout for a study, a class, or a sermon. Start one with New sheet, then add passages from the LIT pane’s verse numbers or by selecting words."));
  } else {
    const ul = make("ul", "desk-sheet__sheets");
    for (const s of sortSheets(sheets)) ul.append(sheetRow(host, s, ul));
    list.append(ul);
  }
  if (mine.length) list.append(ownTemplatesList(host, mine));
  // The standing way into the Sheets tour (E63): a quiet link at the foot,
  // since Study's Help starts Study's own tour and has no line for this one.
  if (host.onTour) {
    const line = make("p", "desk-sheet__tour-line");
    const tour = button("Take the Sheets tour", "desk-sheet__tour");
    tour.addEventListener("click", () => host.onTour());
    line.append(tour);
    list.append(line);
  }
  return { list, chooser, heading };
}

/**
 * A row's name and line: a link where the host gives an address
 * (`sheetHref`, on /sheets/), else a button that opens the record here.
 */
function opener(host, record) {
  const href = host.sheetHref?.(record);
  if (href) {
    const a = make("a", "desk-sheet__open");
    a.href = href;
    return a;
  }
  const b = button("", "desk-sheet__open");
  b.addEventListener("click", () => host.openSheet(record.id, { focusTitle: true }));
  return b;
}

/** One sheet's row: open it, Edit (on /sheets/), Duplicate, Collections…, Delete. */
export function sheetRow(host, s, ul) {
  const li = make("li", "desk-sheet__sheet");
  const open = opener(host, s);
  open.append(make("span", "desk-sheet__open-name", sheetName(s)));
  const passages = s.modules?.filter((m) => m?.type === "passage").length ?? 0;
  // An untitled sheet names its template, so two can be told apart (SH6-7).
  const from = s.title?.trim() ? null : TEMPLATES.find((t) => t.id === s.template && t.id !== "blank")?.name;
  const bits = [s.subtitle, from, `${passages} ${passages === 1 ? "passage" : "passages"}`, s.modified ? `changed ${dateWords(s.modified)}` : ""].filter(Boolean);
  open.append(make("span", "desk-sheet__open-meta", bits.join(" · ")));
  open.dataset.focusKey = `open-${s.id}`;
  // Each button has a key of its own, so a list drawn again keeps focus on
  // the button it was on, not its row's name (Audit 8, SH8-1).
  const dup = button("Duplicate", "desk-sheet__btn desk-sheet__btn--quiet");
  dup.setAttribute("aria-label", `Duplicate ${sheetName(s)}`);
  dup.dataset.focusKey = `duplicate-${s.id}`;
  const hints = [];
  // A sheet of a newer sheet format can't be changed here, so it isn't copied either.
  if (!canEdit(s)) hints.push(unavailable(host, dup, "Made with a newer version of Study, so it can’t be duplicated here."));
  dup.addEventListener("click", () => {
    if (!isBusy(dup)) duplicate(host, s);
  });
  // Edit, first after the name, where the name opens something else: on
  // /sheets/ it opens the sheet's versions (`sheetHref`), so editing took a
  // second press there (E208; BVJ, 2026-11-20). A Sheets pane's name opens
  // the editor itself, so its rows have none. A button, not a link, so it
  // never counts as the row's last link (the grid pins that one to Delete's
  // column) and needs no address of its own; the page's `openSheet` makes it
  // a history entry. Save as template moved to the editor's header then.
  const edit = [];
  if (host.sheetHref) {
    const b = button("Edit", "desk-sheet__btn desk-sheet__btn--quiet");
    // The visible words first, so a voice command naming the button finds it (Audit 8, XA8-4).
    b.setAttribute("aria-label", `Edit ${sheetName(s)}`);
    b.dataset.focusKey = `edit-${s.id}`;
    if (!canEdit(s)) hints.push(unavailable(host, b, "Made with a newer version of Study, so it can’t be edited here."));
    b.addEventListener("click", () => {
      if (!isBusy(b)) host.openSheet(s.id, { focusTitle: true });
    });
    edit.push(b);
  }
  const del = button("Delete", "desk-sheet__btn desk-sheet__btn--quiet");
  del.setAttribute("aria-label", `Delete ${sheetName(s)}`);
  del.dataset.focusKey = `delete-${s.id}`;
  del.addEventListener("click", () => removeRow(host, s, `${sheetName(s)} deleted.`, ul, open, del));
  // Collections… (D13, decision 24): before Delete, as a note's row has it.
  // The popover is loaded when it is pressed, so a page that only lists
  // sheets doesn't carry the floating panel's code.
  const own = [];
  if (host.store && host.opCtx && canEdit(s)) {
    const collect = button("Collections…", "desk-sheet__btn desk-sheet__btn--quiet");
    collect.setAttribute("aria-label", `Collections for sheet “${sheetName(s)}”`);
    collect.dataset.focusKey = `collections-${s.id}`;
    // Says where the sheet is, and keeps saying it (E202); loaded with the popover, so the page stays light.
    import("../collections/collections-popover.js")
      .then(({ keepCollectionsWords, collectionsSubject }) =>
        keepCollectionsWords(collect, { store: host.store, recordId: s.id, subject: collectionsSubject(s) }),
      )
      .catch(() => {});
    collect.addEventListener("click", async () => {
      const { openCollectionsPopover, collectionsSubject } = await import("../collections/collections-popover.js");
      openCollectionsPopover({ trigger: collect, store: host.store, ctx: host.opCtx, recordId: s.id, name: collectionsSubject(s) });
    });
    own.push(collect);
  }
  li.append(open, ...edit, dup, ...own, del, ...hints);
  return li;
}

/**
 * A row's button that can't be used for this sheet, with the reason (Audit 8,
 * XA8-15): `aria-disabled` rather than `disabled`, so a keyboard reaches it
 * and a screen reader hears why, as a description, and the title says it to a
 * mouse. Its click handler stands down (`isBusy`). Returns the description,
 * for the row.
 */
function unavailable(host, b, reason) {
  busy(b);
  b.title = reason;
  const hint = make("span", "sr-only", reason);
  // Named by the button's key, so the same list drawn twice is the same markup (SH8-1).
  hint.id = `deskSheetWhy-${host.idSuffix}-${b.dataset.focusKey}`;
  b.setAttribute("aria-describedby", hint.id);
  return hint;
}

/**
 * The reader's own templates under the sheets (Audit 5, D #1): open one to
 * change it, or delete it. New sheet starts from them.
 */
export function ownTemplatesList(host, mine) {
  const box = make("section", "desk-sheet__own");
  const h = make(host.headingTag ?? "h3", "desk-sheet__list-title", "Your templates");
  h.id = `deskSheetOwn-${host.idSuffix}`;
  box.setAttribute("aria-labelledby", h.id);
  const ul = make("ul", "desk-sheet__sheets");
  for (const t of mine) {
    const li = make("li", "desk-sheet__sheet");
    const open = opener(host, t);
    open.append(make("span", "desk-sheet__open-name", sheetName(t)));
    const parts = t.modules?.length ?? 0;
    const bits = [`Template, ${parts} ${parts === 1 ? "part" : "parts"}`, t.modified ? `changed ${dateWords(t.modified)}` : ""];
    open.append(make("span", "desk-sheet__open-meta", bits.filter(Boolean).join(" · ")));
    open.dataset.focusKey = `open-${t.id}`;
    const del = button("Delete", "desk-sheet__btn desk-sheet__btn--quiet");
    del.setAttribute("aria-label", `Delete template ${sheetName(t)}`);
    del.dataset.focusKey = `delete-${t.id}`;
    del.addEventListener("click", () => removeRow(host, t, `Template ${sheetName(t)} deleted.`, ul, open, del));
    li.append(open, del);
    ul.append(li);
  }
  box.append(h, ul);
  return box;
}

/**
 * Delete a sheet or template from its row, with Undo. The row below takes
 * focus (else the one above, else New sheet). A delete that fails says so,
 * as Duplicate does, and the button stands down while one
 * is under way, so a second press can't send another (Audit 8, SH8-5).
 */
async function removeRow(host, record, said, ul, open, del) {
  if (isBusy(del)) return;
  const done = busy(del);
  let trash = null;
  try {
    trash = await host.store.remove(record.id);
  } catch (err) {
    console.error("Study: couldn't delete a sheet", err);
    done();
    listProblem(host, `The ${isOwnTemplate(record) ? "template" : "sheet"} couldn’t be deleted in this browser. Try again in a moment.`);
    return;
  }
  const entry = trash ? host.store.lastEntry() : null;
  if (entry) showUndo(said, () => undoEntry(entry));
  const rows = Array.from(ul.querySelectorAll(".desk-sheet__open"));
  const at = rows.indexOf(open);
  const next = rows[at + 1] ?? rows[at - 1];
  host.showList({ focus: next ? next.dataset.focusKey : "new-sheet" });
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
 * heard (CP-13). On /sheets/ it goes under the row marked
 * `data-list-problems` (the page's "New sheet…").
 */
export function listProblem(host, text) {
  const head = host.content.querySelector(".desk-sheet__list-head, [data-list-problems]");
  if (head) {
    head.parentElement.querySelector(".desk-sheet__made-not")?.remove();
    head.after(make("p", "desk-sheet__status desk-sheet__made-not", text));
  }
  host.say(text);
}
