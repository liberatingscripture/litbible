// src/scripts/desk/collections/collection-list.js
//
// The list of the reader's collections (STUDY-DESK.md, D13): Study's
// Collections pane on its list (collection-pane.js; the place All
// collections, `?collections`), drawn as my-sheets.js draws the Sheets
// pane's. The title and one primary "New collection…" share a row (E126,
// E186; its ellipsis since Featherboa's Phase 11e, CT-03, as "New sheet…"
// has), then a card per collection in `desk-sheet__*` with its name, a line
// of what it holds, and Delete, which takes it to the trash with the undo
// bar. With none, a sentence says what a collection is, over the help
// page's section.
//
// The button opens its form in place, under its row (E190; BVJ, 2026-11-19),
// as a Sheets pane's "New sheet…" opens its templates: `newCollectionForm`
// (new-collection.js), whose words live in the host's `listState`, so a list
// drawn again while it is open keeps it open with what was typed. The name
// window stays for the ways in that have no list to open on.
//
// It knows nothing of addresses or panes. Its host (see collection-view.js,
// "The host") opens a collection with `open(id)` from a row's button. Focus
// keys are the host's (`key`), and everything this looks for is found inside
// the host's own element (`root`), never with `document.querySelector`, so
// two Collections panes never answer for each other.

import { collectionCount, collectionName } from "../../../lib/desk-collections.mjs";
import { undoEntry } from "../history.js";
import { showNotice, showUndo } from "../undo-bar.js";
import { dateWords, plural } from "../desk-text.js";
import { buttons, make } from "../dom.js";
import { newTabMark } from "../glyphs.js";
import { focusKey, heading } from "./collection-view.js";
import { newCollectionForm } from "./new-collection.js";

const button = buttons("desk-sheet__btn");
const DESCRIPTION_SHOWN = 140;

/** A collection card's second line: its description, how many it shows, and when it changed. */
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
  const title = heading(host, "Collections");
  title.dataset.focusKey = focusKey(host, "title");
  // The title and the button share a row (`desk-sheet__list-head`, the
  // Sheets pane's).
  const actions = make("div", "desk-sheet__list-head");
  const nodes = [actions];
  actions.append(title);
  const fresh = button("New collection…", "desk-sheet__btn desk-sheet__btn--primary");
  fresh.dataset.focusKey = focusKey(host, "new");
  // Its form opens in place under the button's row (E190), as a Sheets pane's
  // templates do under "New sheet".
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
  actions.append(fresh);
  nodes.push(form);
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
  const ul = make("ul", "desk-sheet__sheets");
  for (const c of all) ul.append(listRow(host, c, records, ul));
  nodes.push(ul);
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

/** One collection's card: its name and line, opening it, and Delete. */
function listRow(host, c, records, ul) {
  const name = collectionName(c);
  const li = make("li", "desk-sheet__sheet");
  const open = button("", "desk-sheet__open");
  open.addEventListener("click", () => host.open(c.id));
  open.dataset.focusKey = focusKey(host, `open-${c.id}`);
  open.append(make("span", "desk-sheet__open-name", name), make("span", "desk-sheet__open-meta", metaLine(c, records)));
  const del = button("Delete", "desk-sheet__btn desk-sheet__btn--quiet");
  del.setAttribute("aria-label", `Delete ${name}`);
  del.dataset.focusKey = focusKey(host, `delete-${c.id}`);
  del.addEventListener("click", async () => {
    const keys = [...ul.querySelectorAll(".desk-sheet__open")].map((a) => a.dataset.focusKey);
    const at = keys.indexOf(open.dataset.focusKey);
    let trash = null;
    try {
      trash = await host.store.remove(c.id);
    } catch (err) {
      console.error("Study: couldn’t delete a collection", err);
      showNotice("The collection couldn’t be deleted in this browser. Try again in a moment.");
      return;
    }
    const entry = trash ? host.store.lastEntry() : null;
    if (entry) showUndo(`${name} deleted.`, () => undoEntry(entry));
    host.refresh([keys[at + 1], keys[at - 1], focusKey(host, "new")].filter(Boolean));
  });
  li.append(open, del);
  return li;
}
