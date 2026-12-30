// src/scripts/desk/collections/new-collection.js
//
// "New collection" (D13, mock part d), in two forms that write the same way:
//
// - `newCollectionForm`, the collections list's own (E190; BVJ, 2026-11-19:
//   "opening the new collection dialogue on the pane surface instead of a
//   window, like the sheets pane does"): a card under the list's "New
//   collection" button, in the Collections pane and on /collections/, as a
//   Sheets pane's "New sheet" opens its templates in place. The command row's
//   "New collection…" opens the same card in its pane.
// - `openNewCollection`, the name window (name-window.js), for the ways in
//   that have no list to open on: the pick window's and the Notebook's
//   "New collection…" open it with `members`, and `firstMember` (one member)
//   with a `lead` saying what the new collection will start with ("Luke 2:10
//   will be its first passage.") stays for one, though since E324 a passage
//   starts a collection through Save's "New collection" field instead.
//
// Both draw their fields with `nameForm` (name-window.js), the first through
// `formUnderButton`, which "New label…" shares (E338): Name, which is
// required, and an optional Description (E174). The module knows nothing of
// the page: it writes through `store.change` and hands the new collection to
// `onCreated`.
//
// The write is one step in the history (so Ctrl+Z takes the collection back,
// first member and all), and it is made inside the transaction's own read,
// so a collection another tab made a moment ago is never in the way (names
// needn't differ, D13 decision 14).

import { collectionTooBig } from "../../../lib/desk-collection-format.mjs";
import { createCollection } from "../../../lib/desk-collections.mjs";
import { planSave } from "../../../lib/desk-store-core.mjs";
import { formUnderButton, openNameWindow } from "./name-window.js";

const FAILED = "That couldn’t be saved in this browser, so nothing was made. Try again.";

// A description can be given from the start, as Rename… lets it be changed
// later (E174); it is optional, since only the first field is.
const FIELDS = [
  { key: "name", label: "Name", maxLength: 200 },
  { key: "description", label: "Description", multiline: true, maxLength: 1000 },
];

/**
 * The write both forms make: the collection, with its first members, in one
 * step of the history. Resolves to a sentence saying what went wrong, or null
 * once `onCreated(collection, entry)` has been called.
 */
async function writeNew({ store, ctx, name, description = "", members = [], onCreated }) {
  let made = null;
  try {
    await store.change(async () => {
      made = createCollection({ name, description, members }, { now: new Date().toISOString(), ...ctx() });
      return planSave(made);
    });
  } catch (err) {
    if (collectionTooBig(err)) return "That collection is too big to keep.";
    console.error("Study: the collection couldn’t be made", err);
    return FAILED;
  }
  onCreated(made, store.lastEntry?.() ?? null);
  return null;
}

/**
 * Open the window. `ctx` is what a record is stamped with ({ client,
 * contentVersion }). `firstMember` becomes the collection's first member; `members`
 * (step 5: "Add to collection…" on rows chosen, and a label's shortcut) start it
 * with several, or with a rule.
 * `onCreated(collection, entry)` is called after the write, with the history
 * entry that undoes it. `heading` names where the window was opened from:
 * by default "Add to collection", the rows' command.
 *
 * @param {{ store: object, ctx: () => object,
 *   near?: { left: number, top: number } | null,
 *   firstMember?: object | null, members?: object[], lead?: string, heading?: string,
 *   back?: HTMLElement | (() => HTMLElement | null) | null,
 *   onCreated?: (collection: object, entry: object | null) => void }} options
 */
export function openNewCollection({ store, ctx, near = null, firstMember = null, members = [], lead = "", heading = "Add to collection", back = null, onCreated = () => {} }) {
  return openNameWindow({
    heading,
    title: "New collection",
    lead,
    submit: "Create",
    fields: FIELDS,
    near,
    back,
    onSubmit: ({ name, description = "" }) =>
      writeNew({ store, ctx, name, description, members: firstMember ? [firstMember] : members, onCreated }),
  });
}

/**
 * The list's form, opened in place under `opener` (E190), as a Sheets pane's
 * template chooser opens under "New sheet" (my-sheets.js, `templateChooser`):
 * `formUnderButton`'s (name-window.js), over the collection's fields. Create
 * closes it and hands the new collection to `onCreated`.
 *
 * @param {{ store: object, ctx: () => object, opener: HTMLButtonElement, idSuffix?: string,
 *   state: { open: boolean, name: string, description: string },
 *   keys: (name: string) => string,
 *   onCreated: (collection: object, entry: object | null) => void }} options
 * @returns {HTMLElement & { toggle: () => void, show: (focus?: boolean) => void, shut: () => void }}
 */
export function newCollectionForm({ store, ctx, opener, idSuffix = "", state, keys, onCreated }) {
  return formUnderButton({
    id: `collectionNew${idSuffix ? `-${idSuffix}` : ""}`,
    opener,
    name: "New collection",
    submit: "Create",
    fields: FIELDS,
    state,
    keys,
    onSubmit: ({ name, description = "" }, putAway) =>
      writeNew({
        store,
        ctx,
        name,
        description,
        // The form is put away before the host takes over the view, as a
        // template picked shuts the Sheets chooser.
        onCreated: (made, entry) => {
          putAway();
          onCreated(made, entry);
        },
      }),
  });
}
