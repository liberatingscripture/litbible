// src/scripts/desk/collections/collection-list.js
//
// The list of the reader's collections (STUDY-DESK.md, D13): Study's
// Collections pane on its list (collection-pane.js; the place All
// collections, `?collections`), drawn as my-sheets.js draws the list of
// sheets. The title and one primary "New collection…" share a row (E126,
// E186; its ellipsis since Featherboa's Phase 11e, CT-03, as "New sheet…"
// has), then the collections, newest change first, as one listbox of the
// kit's rows (the Notebook's), each its name and a line of what it holds.
// With none, a sentence says what a collection is, over the help page's
// section.
//
// **It chooses rows, then acts** (Phase 11e; SITE-FEATHERBOA.md, "Select,
// then act"; NB-11; ../choose-rows.js): a press chooses a collection, and
// Enter or a double-click opens it (E286); Ctrl (⌘), Shift, and Space choose
// more. While any are chosen, "New collection…" gives its place to "3
// chosen," Open (one), Delete…,
// and Clear; Delete… asks above the rows and takes them all to the trash in
// one change, which one Ctrl+Z, or the bar's Undo, brings back. The pane
// draws the list again at every change to the notebook, so what is chosen
// lives in the host's `listState` (`choice`), as the form's words do.
//
// The button opens its form in place, under its row (E190; BVJ, 2026-11-19),
// as a Sheets pane's "New sheet…" opens its templates: `newCollectionForm`
// (new-collection.js), whose words live in the host's `listState`, so a list
// drawn again while it is open keeps it open with what was typed. Rows
// chosen put it away, keeping the words. The name window stays for the ways
// in that have no list to open on.
//
// It knows nothing of addresses or panes. Its host (see collection-view.js,
// "The host") opens a collection with `open(id)` and draws the list again
// with `refresh(keys)`. Focus keys are the host's (`key`), and everything
// this looks for is found inside the host's own element (`root`), never with
// `document.querySelector`, so two Collections panes never answer for each
// other.

import { NOTHING, focusAfter } from "../../../lib/desk-choose.mjs";
import { collectionCount, collectionName } from "../../../lib/desk-collections.mjs";
import { COLLECTION_COMMANDS, collectionCommandsFor, listDeleteWords } from "../../../lib/desk-list-choice.mjs";
import { undoEntry } from "../history.js";
import { showUndo } from "../undo-bar.js";
import { askDelete, choiceBar, chooseRows } from "../choose-rows.js";
import { dateWords, plural } from "../desk-text.js";
import { buttons, make } from "../dom.js";
import { newTabMark } from "../glyphs.js";
import { focusKey, heading } from "./collection-view.js";
import { newCollectionForm } from "./new-collection.js";

const button = buttons("desk-sheet__btn");
const DESCRIPTION_SHOWN = 140;
let seq = 0;

/** A collection's small line: its description, how many it shows, and when it changed. */
export function metaLine(c, records) {
  const text = (c.description ?? "").replace(/\s+/g, " ").trim();
  const description = text.length > DESCRIPTION_SHOWN ? `${text.slice(0, DESCRIPTION_SHOWN - 1)}…` : text;
  const when = c.modified && dateWords(c.modified) ? `changed ${dateWords(c.modified)}` : "";
  return [description, plural(collectionCount(c, records), "item"), when].filter(Boolean).join(" · ");
}

/** Newest change first, then by name. */
export const byChange = (a, b) =>
  String(b.modified ?? "").localeCompare(String(a.modified ?? "")) || collectionName(a).localeCompare(collectionName(b)) || (a.id < b.id ? -1 : 1);

/**
 * The list view: { nodes, focus }, as `collectionView` returns one
 * collection's.
 *
 * @param {object} host the view's host (collection-view.js)
 */
export async function collectionList(host) {
  const { store, ctx } = host;
  const records = await store.all();
  const all = records.filter((r) => r?.kind === "collection").sort(byChange);
  const n = ++seq;
  const title = heading(host, "Collections");
  title.id = `deskCollectionsTitle${n}`;
  title.dataset.focusKey = focusKey(host, "title");
  // The title and the button share a row (`desk-sheet__list-head`, the
  // Sheets list's).
  const actions = make("div", "desk-sheet__list-head desk-lists__head");
  const nodes = [actions];
  const fresh = button("New collection…", "desk-sheet__btn desk-sheet__btn--primary");
  fresh.dataset.focusKey = focusKey(host, "new");
  // Its form opens in place under the button's row (E190), as a Sheets pane's
  // templates do under "New sheet…".
  const form = newCollectionForm({
    store,
    ctx,
    opener: fresh,
    idSuffix: host.idSuffix,
    state: host.listState,
    keys: (name) => focusKey(host, name),
    // Straight into the new collection, where "Add ▾" is.
    onCreated: (made, entry) => {
      if (entry) showUndo(`${collectionName(made)} made.`, () => undoEntry(entry));
      host.open(made.id);
    },
  });
  fresh.addEventListener("click", () => form.toggle());
  const acts = make("span", "desk-sheet__list-acts");
  acts.append(fresh);

  const byId = new Map(all.map((c) => [c.id, c]));
  const order = all.map((c) => c.id);
  const chosen = () => rows.choice.chosen.map((id) => byId.get(id)).filter(Boolean);
  let asking = false;
  const bar = choiceBar({
    id: `deskCollectionsWhy${n}`,
    commands: COLLECTION_COMMANDS,
    onRun: (key, trigger) => {
      if (key === "open") host.open(chosen()[0].id);
      else if (key === "delete") askDeleteHere(chosen(), trigger);
    },
    onAll: () => {
      rows.all();
      rows.refocus();
    },
    onClear: () => {
      rows.clear();
      rows.refocus();
    },
    keys: (name) => focusKey(host, name),
  });
  const ask = make("div", "desk-lists__ask");
  ask.hidden = true;
  actions.append(title, acts, bar.el, bar.live);
  nodes.push(form);

  const box = make("div", "desk-nb__list desk-lists__rows");
  box.setAttribute("role", "listbox");
  box.setAttribute("aria-multiselectable", "true");
  box.setAttribute("aria-labelledby", title.id);
  for (const c of all) box.append(listRow(host, c, records));
  const rows = chooseRows({
    list: box,
    choice: host.listState.choice ?? NOTHING,
    // Enter or a double-click opens the collection, as Open does (E286).
    open: (id) => {
      if (!byId.has(id)) return false;
      host.open(id);
      return true;
    },
    onChange: (choice) => {
      host.listState.choice = choice;
      const count = choice.chosen.length;
      acts.hidden = count > 0;
      if (count) form.shut();
      bar.draw(collectionCommandsFor(chosen()), count, order.length);
    },
    // The Delete key asks Delete… of what is chosen (E275).
    remove: (row) => bar.run("delete", row),
  });
  rows.setOrder(order);
  rows.draw();
  // "New collection…" while rows are chosen: the choice goes, and the button is back.
  const toggle = form.toggle;
  form.toggle = () => {
    if (rows.choice.chosen.length) rows.clear();
    toggle();
  };

  /** Delete…, asked just above the first row chosen (E275); focus then goes to the next row not chosen, else the one before, else New collection…. */
  function askDeleteHere(these, trigger) {
    if (asking || !these.length) return;
    asking = true;
    const after = focusAfter(order, these.map((c) => c.id));
    askDelete({
      slot: ask,
      list: box,
      home: (slot) => box.before(slot),
      store,
      ctx,
      records: these,
      words: listDeleteWords(these),
      onCancel: () => {
        asking = false;
        if (trigger.isConnected) trigger.focus();
      },
      onDone: () => {
        asking = false;
        host.listState.choice = NOTHING;
        host.refresh([...(after ? [focusKey(host, `open-${after}`)] : []), focusKey(host, "new")]);
      },
    });
  }

  if (!all.length) {
    // The empty list says what a collection is.
    nodes.push(
      make(
        "p",
        "desk-np__intro",
        "A collection gathers your notes, highlights, bookmarks, sheets, and passages for one purpose, such as a class, a sermon series, or a season. Start one here with “New collection…,” or with “Add to collection…” in any verse’s menu.",
      ),
    );
    const help = make("p");
    help.append(helpLink(host));
    nodes.push(help);
    return { nodes, focus: title };
  }
  nodes.push(ask, box);
  return { nodes, focus: title };
}

/** "How collections work", the help page's section, in a new tab, saying so (the desk's other help links do). */
function helpLink(host) {
  const link = make("a", null, "How collections work");
  link.href = `${host.base}study/help/#collections`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.append(newTabMark(), make("span", "sr-only", " (opens in a new tab)"));
  return link;
}

/**
 * One collection's row, the kit's row as the Notebook's are: its name, then
 * its line. Its focus key is the one "‹ All collections" gives back
 * (`open-<id>`).
 */
function listRow(host, c, records) {
  const node = make("div", "kit-row desk-nb__row desk-lists__row");
  node.setAttribute("role", "option");
  node.dataset.key = c.id;
  node.dataset.focusKey = focusKey(host, `open-${c.id}`);
  node.tabIndex = -1;
  node.setAttribute("aria-selected", "false");
  node.append(make("p", "desk-nb__words desk-lists__name", collectionName(c)), make("div", "desk-nb__line", metaLine(c, records)));
  return node;
}
