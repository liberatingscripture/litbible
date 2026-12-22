// src/scripts/desk/sheets/add-forms.js
//
// The sheet editor's two forms that bring things onto a sheet (Audit 6,
// LG6-2, taken out of `createSheetEditor` as my-sheets.js was): the passage
// form ("Passage…", and the one under a card from the gap's "Add" pill),
// which reads a typed reference or a place from the notebook, and the
// "From my notes…" chooser (E62). Each draws into an element the editor
// gives it; where the parts go, and the change that adds them, stay the
// editor's, handed in as `host`:
//
// - `store` and `ctx`, as the editor has them, and `opCtx()`;
// - `sheet()`, the sheet shown now (read again after every wait, since the
//   leader may have moved on);
// - `addPassage(fields, target)`, the editor's own, which places a passage
//   and says so;
// - `change(op, options)`, `insertIndex(sheet)`, `say(text)`, `cards` (the
//   drawn cards by part id) and `focusNewPart(card)`, for the chooser's one
//   change.

import { collectionSheetParts } from "../../../lib/desk-collection-sheet.mjs";
import { collectionCount, collectionName } from "../../../lib/desk-collections.mjs";
import { canEdit } from "../../../lib/desk-records.mjs";
import { againNote } from "../../../lib/desk-sheet-add.mjs";
import { SHEET_LIMITS } from "../../../lib/desk-sheet-format.mjs";
import { addModule } from "../../../lib/desk-sheets.mjs";
import { fitModules, notAlreadyOn, notebookItems, partsFor } from "../../../lib/desk-sheet-from-notes.mjs";
import { passageForReference, passageFromRecord, sheetName } from "../../../lib/desk-sheet-passages.mjs";
import { recordReference } from "../../../lib/desk-store-core.mjs";
import { describeRefusal } from "../../../lib/desk-sheet-ref-refusal.mjs";
import { parseReference } from "../../search-core.js";
import { bookKeyToLabel } from "../../../data/books.js";
import { loadChapterPage } from "../chapter-page.js";
import { collectionsHref } from "../collections/add-passage.js";
import { extras, nothingAdded, readChapters } from "../collections/collection-sheet.js";
import { buttons, describe, make } from "../dom.js";
import { showNotice } from "../undo-bar.js";
import { plural } from "../desk-text.js";

const button = buttons("desk-sheet__btn");

/** A chapter's anchor text, or null when it can't be read. */
async function chapterText(bookKey, chapter) {
  try {
    const source = await loadChapterPage(bookKey, chapter);
    return source.textBox ? source.anchorText() : null;
  } catch (_) {
    return null;
  }
}

/**
 * The Collection choice in "From my notes…" (D13, step 7): the reader's
 * collections, each a button that brings the whole collection on as one block
 * of parts, in one change, through the same converter a collection's "Add to
 * sheet…" uses
 * (desk-collection-sheet.mjs), run over the sheet as saved. With no
 * collections it is one plain line and a link to Study's Collections. Its words say
 * the whole collection goes, at once (E181; BVJ, 2026-11-19: "From a
 * collection" read as picking from one), since the rows above are checked
 * one by one and added by Add.
 */
function collectionChoice(host, records, box, close) {
  const wrap = make("div", "desk-sheet__from");
  wrap.append(make("p", "desk-sheet__from-title", "Or add a whole collection"));
  const list = records
    .filter((r) => r?.kind === "collection" && !r.deleted && Array.isArray(r.members))
    .sort((a, b) => String(b.modified ?? "").localeCompare(String(a.modified ?? "")) || collectionName(a).localeCompare(collectionName(b)));
  if (!list.length) {
    const line = make("p", "desk-sheet__empty", "You have no collections yet. Make one in ");
    const link = make("a", "", "Collections");
    link.href = collectionsHref;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    line.append(link, ".");
    wrap.append(line);
    return wrap;
  }
  wrap.append(make("p", "desk-sheet__empty", "Pressing one adds everything in it at once, in the order its page shows."));
  const ul = make("ul", "desk-sheet__from-list");
  for (const c of list) {
    const li = make("li");
    const b = button("", "desk-sheet__from-item");
    b.append(make("span", "desk-sheet__from-ref", collectionName(c)), make("span", "desk-sheet__from-kind", plural(collectionCount(c, records), "item")));
    b.addEventListener("click", () => addCollection(host, c, box, close, b));
    li.append(b, describe(b, "Adds the whole collection to the sheet at once."));
    ul.append(li);
  }
  wrap.append(ul);
  return wrap;
}

/** Bring collection `c` on as one block of parts, where "From my notes…" puts its parts. */
async function addCollection(host, c, box, close, trigger) {
  trigger.disabled = true;
  const name = collectionName(c);
  let records = [];
  let chapters = new Map();
  try {
    records = await host.store.all();
    const col = records.find((r) => r?.id === c.id && r.kind === "collection" && !r.deleted) ?? c;
    chapters = await readChapters(col, records, chapterText);
    c = col;
  } catch (_) {}
  const now = host.sheet();
  if (box.hidden || !now || !canEdit(now)) return;
  const contentVersion = host.ctx().contentVersion;
  const first = collectionSheetParts(c, records, now, { chapters, contentVersion });
  if (!first.parts.length) {
    host.say(nothingAdded(name, sheetName(now), first));
    trigger.disabled = false;
    return;
  }
  close(false);
  let result = first;
  host.change((s) => {
    // Run again on the sheet as saved, which another tab may have grown, or
    // already put some of these on (PC8B-1).
    result = collectionSheetParts(c, records, s, { chapters, contentVersion });
    if (!result.parts.length) return s;
    let at = host.insertIndex(s);
    return result.parts.reduce((acc, m) => addModule(acc, m, at++, host.opCtx()), s);
  }, {
    announce: `${name} added, ${first.parts.length === 1 ? "1 part" : `${first.parts.length} parts`}.${extras(first, { full: true })}`,
    after: () => {
      // What went on again is seen as well as heard (E302).
      if (result.again > 0) showNotice(`${name} added, ${result.parts.length === 1 ? "1 part" : `${result.parts.length} parts`}.${extras(result, { full: true })}`);
      const card = host.cards.get(result.parts[0]?.id);
      card?.el.scrollIntoView({ block: "nearest" });
      host.focusNewPart(card);
    },
  });
}

/**
 * The "From my notes…" chooser (E62): the notebook's notes, highlights and
 * pinned footnotes on this sheet's passages (everything, newest first, on a
 * sheet with none yet), each with a box to tick; "Add" brings the ticked
 * ones on as parts in one change, so one Ctrl+Z takes them all back. A
 * question becomes a Question part, any other note or a pinned footnote becomes a Text part,
 * a highlight a passage (its chapter is read first, so part of a verse
 * keeps its words). What is already on the sheet says so, and goes on again
 * when ticked, the bar saying how many were there (BVJ, 2026-12-08, E302:
 * “all the ways of adding should allow the add but always note it if it's a
 * duplicate”; E62 had refused them). The parts go after the part last
 * worked in, else at the end.
 */
export async function openFromNotes(host, box, close) {
  box.hidden = false;
  box.replaceChildren(make("p", "desk-sheet__from-title", "From my notes"), make("p", "desk-sheet__empty", "Looking in your Notebook…"));
  let records = [];
  try {
    records = await host.store.all();
  } catch (_) {}
  const sheet = host.sheet();
  if (box.hidden || !sheet) return;
  const items = notebookItems(sheet, records);
  const hasPassages = sheet.modules.some((m) => m?.type === "passage");
  box.replaceChildren(make("p", "desk-sheet__from-title", hasPassages ? "From my notes on this sheet’s passages" : "From my notes"));
  const cancel = button("Cancel", "desk-sheet__btn desk-sheet__btn--tinted");
  cancel.addEventListener("click", () => close(true));
  const fromCollection = collectionChoice(host, records, box, close);
  if (!items.length) {
    box.append(
      make("p", "desk-sheet__empty", hasPassages
        ? "None of your notes, highlights, or pinned footnotes fall on this sheet’s passages. Make one there, or add the passage they are on."
        : "Notes, highlights, and pinned footnotes you make will be listed here, to bring onto a sheet."),
      fromCollection,
      cancel,
    );
    (fromCollection.querySelector("button") ?? cancel).focus();
    return;
  }
  box.append(make("p", "desk-sheet__empty", "Check what to bring. A question note becomes a Question part, any other note or a pinned footnote becomes a Text part, and a highlight becomes a passage."));
  const KIND = { question: "Question", note: "Note", highlight: "Highlight", footnote: "Footnote" };
  const picks = new Map();
  const go = button("Add", "desk-sheet__btn desk-sheet__btn--primary");
  go.disabled = true;
  const count = () => {
    const k = picks.size;
    go.textContent = k ? `Add ${k === 1 ? "1 part" : `${k} parts`}` : "Add";
    go.disabled = !k;
  };
  const ul = make("ul", "desk-sheet__from-list");
  items.forEach((it, i) => {
    const li = make("li");
    const label = make("label", "desk-sheet__from-item desk-sheet__pick");
    const tick = make("input");
    tick.type = "checkbox";
    label.append(tick, make("span", "desk-sheet__from-ref", recordReference(it.record)), make("span", "desk-sheet__from-kind", it.onSheet ? `${KIND[it.kind]} · on the sheet already` : KIND[it.kind]));
    if (it.words) label.append(make("span", "desk-sheet__from-words", it.words.length > 90 ? it.words.slice(0, 89) + "…" : it.words));
    tick.addEventListener("change", () => {
      if (tick.checked) picks.set(i, it);
      else picks.delete(i);
      count();
    });
    li.append(label);
    ul.append(li);
  });
  const actions = make("div", "desk-sheet__add-row");
  actions.append(go, cancel);
  box.append(ul, fromCollection, actions);
  ul.querySelector("input:not(:disabled)")?.focus();
  go.addEventListener("click", async () => {
    const chosen = [...picks.values()];
    if (!chosen.length) return;
    go.disabled = true;
    // The highlights' chapters, so part of a verse keeps its words.
    const chapters = new Map();
    for (const it of chosen) {
      if (it.kind !== "highlight") continue;
      const key = `${it.record.bookKey} ${it.record.chapter}`;
      if (!chapters.has(key)) chapters.set(key, await chapterText(it.record.bookKey, it.record.chapter));
    }
    const now = host.sheet();
    if (box.hidden || !now || !canEdit(now)) return;
    const opts = { chapter: (r) => chapters.get(`${r.bookKey} ${r.chapter}`) ?? null, contentVersion: host.ctx().contentVersion };
    // The parts that fit `s`, and how many of them it holds already (E302).
    const plan = (s) => {
      const fresh = new Set(notAlreadyOn(s, records, chosen));
      const made = chosen.flatMap((it) => partsFor([it], opts).map((m) => ({ m, held: !fresh.has(it) })));
      const fit = fitModules(s, made.map((x) => x.m));
      return { ...fit, again: made.slice(0, fit.modules.length).filter((x) => x.held).length };
    };
    const first = plan(now);
    if (!first.modules.length) {
      host.say(`A sheet holds at most ${SHEET_LIMITS.modules} parts, so nothing more fits.`);
      go.disabled = false;
      return;
    }
    close(false);
    const words = (p) =>
      `${p.modules.length === 1 ? "1 part" : `${p.modules.length} parts`} added from your notes.${againNote(p.again, p.modules.length)}${p.dropped ? ` ${p.dropped} more didn’t fit.` : ""}`;
    let done = first;
    host.change((s) => {
      // Planned again on the sheet as saved, which another tab may have grown,
      // or put one of these on (PC8B-1).
      done = plan(s);
      if (!done.modules.length) return s;
      let at = host.insertIndex(s);
      return done.modules.reduce((acc, m) => addModule(acc, m, at++, host.opCtx()), s);
    }, {
      announce: words(first),
      after: () => {
        // What went on again is seen as well as heard (E302).
        if (done.again > 0) showNotice(words(done));
        const added = done.modules;
        const c = host.cards.get(added[0]?.id);
        c?.el.scrollIntoView({ block: "nearest" });
        host.focusNewPart(c);
      },
    });
  });
}

/**
 * The "Passage…" form: a typed reference, or a place from the notebook.
 * `target` ({ after: id }) is where a card's form puts the passages it adds;
 * the bar's form has none and adds after the part last worked in.
 */
export async function openPassageForm(host, form, target = null, { focus = true } = {}) {
  form.replaceChildren();
  const line = make("form", "desk-sheet__ref");
  const input = make("input");
  input.type = "text";
  input.placeholder = "A reference, such as John 3:16–18";
  input.setAttribute("aria-label", "Passage to add");
  const go = make("button", "desk-sheet__btn desk-sheet__btn--primary", "Add");
  go.type = "submit";
  const problem = make("p", "desk-sheet__problem");
  problem.setAttribute("role", "alert");
  // A passage added again says so here, where the reader added it (BA75);
  // the pane's live region has already announced it.
  const note = make("p", "desk-sheet__empty");
  note.hidden = true;
  const added = (result) => {
    note.hidden = !result?.again;
    note.textContent = result?.again ? result.message : "";
  };
  line.append(input, go);
  line.addEventListener("submit", async (e) => {
    e.preventDefault();
    added(null);
    const typed = input.value.replace(/[–—]/g, "-");
    const ref = parseReference(typed);
    if (!ref) {
      problem.textContent = describeRefusal(typed, { parse: parseReference, label: bookKeyToLabel })
        ?? "That isn’t a reference the LIT can read. Try a book, a chapter, and verses, such as Romans 5:6–10.";
      return;
    }
    problem.textContent = "";
    const chapter = await chapterText(ref.bookKey, ref.chapter);
    const found = passageForReference(chapter, ref, host.ctx().contentVersion);
    if (found.problem) {
      problem.textContent = found.problem;
      return;
    }
    const result = await host.addPassage(found.fields, target);
    added(result);
    if (result) input.value = "";
  });
  form.append(line, problem, note);
  if (focus) input.focus(); // the field takes focus as the form opens (SH5-11), unless it opened by itself

  // From the notebook: its notes, highlights and bookmarks, newest first.
  const fromBook = make("div", "desk-sheet__from");
  fromBook.append(make("p", "desk-sheet__from-title", "From my notes"));
  form.append(fromBook);
  let records = [];
  try {
    records = (await host.store.all())
      .filter((r) => ["note", "highlight", "bookmark", "savedPassage"].includes(r.kind) && r.bookKey && Number.isInteger(r.verse))
      .sort((a, b) => String(b.modified ?? "").localeCompare(String(a.modified ?? "")))
      .slice(0, 40);
  } catch (_) {}
  if (!records.length) {
    fromBook.append(make("p", "desk-sheet__empty", "Notes, highlights, bookmarks, and saved passages you make will be listed here."));
    return;
  }
  const ul = make("ul", "desk-sheet__from-list");
  const KIND = { note: "Note", highlight: "Highlight", bookmark: "Bookmark", savedPassage: "Saved passage" };
  for (const r of records) {
    const li = make("li");
    const b = button("", "desk-sheet__from-item");
    const kind = r.kind === "note" && r.marker === "question" ? "Question" : KIND[r.kind];
    b.append(make("span", "desk-sheet__from-ref", recordReference(r)), make("span", "desk-sheet__from-kind", kind));
    const words = r.kind === "note" ? r.body : r.quote?.exact;
    if (words) b.append(make("span", "desk-sheet__from-words", words.length > 90 ? words.slice(0, 89) + "…" : words));
    b.addEventListener("click", async () => {
      const chapter = await chapterText(r.bookKey, r.chapter);
      const fields = passageFromRecord(r, chapter, host.ctx().contentVersion);
      added(null);
      if (fields) added(await host.addPassage(fields, target));
    });
    li.append(b);
    ul.append(li);
  }
  fromBook.append(ul);
}
