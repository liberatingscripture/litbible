// src/scripts/desk/collections/collection-drop.js
//
// A drag from a tab beside a collection's place put into its list (E302):
// the Search tab's results and the Notebook tab's records, dragged onto the
// members. The drag carries a token alone and the tab's offer waits in
// sheets/sheet-offers.js; an offer a collection can take has `members`,
// `{ recordIds, passages }`, the records' ids and whole-verse passages.
//
// Where it lands is the order's: in My order before the row the green line
// shows, the line following the pointer as a row's move does
// (collection-view.js, `wireMoves`); in Bible order and By type, which place
// a member by its verses, where it will sit (`dropLanding`), the order kept.
// Every drop is one `store.change` over the collection as that transaction
// reads it (`planDrop`), so one Ctrl+Z takes it back, and the undo bar says
// what went in, as "Add to collection…" says it (add-records.js). That
// write and its bar are `dropIntoCollection`, which a collection's name in
// Study's sidebar drops through too (../sidebar-drop.js, E302 step 2), with
// no view: at the end of My order, the order kept.

import { canEdit } from "../../../lib/desk-records.mjs";
import { collectionName, dropLanding, planDrop } from "../../../lib/desk-collections.mjs";
import { collectionTooBig } from "../../../lib/desk-collection-format.mjs";
import { passageFromVerses, passageReference } from "../../../lib/desk-sheet-passages.mjs";
import { heldOffer, takeOffer } from "../sheets/sheet-offers.js";
import { undoEntry } from "../history.js";
import { showNotice, showUndo } from "../undo-bar.js";
import { make } from "../dom.js";
import { collectionLink } from "./add-passage.js";
import { addedName } from "./add-records.js";
import { revealRow } from "./reveal-row.js";

const GONE = "That collection couldn’t be changed. It may have been deleted. Nothing was added.";
const FAILED = "That couldn’t be added. Nothing was changed. Try again in a moment.";

const stamp = (host) => ({ now: new Date().toISOString(), ...host.ctx() });

/** The offer a drag over the list holds, when it is one a collection can take. */
const membersOf = (dataTransfer) => {
  const offer = heldOffer(dataTransfer);
  return offer?.members && typeof offer.members === "object" ? offer.members : null;
};

/**
 * Hear drops of a tab's offer on the collection's members (`zone`, its
 * `.collection-page__members`). `order` is the order on screen and `records`
 * the notebook the view was drawn from; `write(plan)` is the view's
 * `writePlan` for this host.
 */
export function wireDrops(host, c, zone, { order, records, write }) {
  if (!canEdit(c)) return;
  const marker = make("div", "desk-sheet__drop");
  marker.setAttribute("aria-hidden", "true");
  // A text kept with a row (E320) is no place of its own: it goes with its row.
  const rows = () => [...zone.querySelectorAll("[data-row-key]:not(.collection-page__kept)")];
  const rowFor = (key) => rows().find((r) => r.dataset.rowKey === key) ?? null;
  /** My order's row the pointer is above, or null for the end. */
  const under = (y) =>
    rows().find((r) => {
      const box = r.getBoundingClientRect();
      return y < box.top + box.height / 2;
    }) ?? null;
  // Where the order puts what is dragged, worked out once a drag.
  let landing = { members: null, key: undefined };
  const landed = (members) => {
    if (landing.members !== members) landing = { members, key: dropLanding(c, members, records, order, stamp(host)) };
    return landing.key;
  };
  const clear = () => marker.remove();
  const show = (at) => {
    if (at) at.parentNode.insertBefore(marker, at);
    else zone.append(marker);
  };

  const over = (e) => {
    const members = membersOf(e.dataTransfer);
    if (!members) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    if (order === "mine") {
      show(under(e.clientY));
      return;
    }
    const key = landed(members);
    // Nothing new: no line, and the drop says it is there already.
    if (key === undefined) clear();
    else show(key ? rowFor(key) : null);
  };
  zone.addEventListener("dragenter", over);
  zone.addEventListener("dragover", over);
  zone.addEventListener("dragleave", (e) => {
    if (!zone.contains(e.relatedTarget)) clear();
  });
  zone.addEventListener("drop", async (e) => {
    if (!membersOf(e.dataTransfer)) return;
    const offer = takeOffer(e.dataTransfer);
    if (!offer?.members) return;
    e.preventDefault();
    const before = order === "mine" ? (under(e.clientY)?.dataset.rowKey ?? null) : null;
    clear();
    landing = { members: null, key: undefined };
    // Focus stays where it was, as a drop on a sheet leaves it in the tab;
    // the first row added is brought into view.
    const plan = await dropIntoCollection({ ...host, collectionId: c.id, name: collectionName(c), members: offer.members, before, write });
    const key = plan?.newIds?.[0];
    if (!key || !host.refresh) return;
    const reveal = () => revealRow(host.root?.querySelector(`[data-row-key="${CSS.escape(key)}"]`));
    await host.refresh([], { drawn: reveal });
    reveal();
  });
}

/** Each passage with its comparison copy, read from its chapter (null where it can't be read). */
async function withCopies({ ctx, chapterText }, passages) {
  const texts = new Map();
  const { contentVersion } = ctx();
  const out = [];
  for (const p of passages ?? []) {
    if (typeof p?.verseCopy === "string") {
      out.push(p);
      continue;
    }
    const key = `${p.bookKey} ${p.chapter}`;
    if (!texts.has(key)) texts.set(key, await Promise.resolve(chapterText?.(p.bookKey, p.chapter)).catch(() => null));
    out.push(passageFromVerses(texts.get(key), p, p.verse, p.endVerse ?? p.verse, contentVersion));
  }
  return out;
}

/** One write of a plan over the notebook as the transaction reads it, as the view's `writePlan` does. */
async function writeOver(store, plan) {
  let made = null;
  try {
    await store.change(async ({ all }) => {
      made = plan(await all());
      return made.changed ? made : null;
    });
  } catch (err) {
    if (collectionTooBig(err)) return { refused: err };
    console.error("Study: the collection couldn’t be changed", err);
    return { failed: true };
  }
  return made ?? { failed: true };
}

/** What the bar calls the one thing a drop held. */
function oneName(members, all) {
  const [id] = members.recordIds ?? [];
  if (id) {
    const r = all.find((x) => x?.id === id);
    return r ? addedName(r) : null;
  }
  const [p] = members.passages ?? [];
  return p ? passageReference(p) : null;
}

/**
 * Put a drop's members into the collection `collectionId` before the row
 * `before` (My order; null: the end of My order, the order kept), and say so
 * on the undo bar, with Undo and Open collection. The collection's place
 * drops here (`wireDrops`, with its view's `write`), and so does its name in
 * Study's sidebar (../sidebar-drop.js), which has no view: `write` is then
 * one `store.change` of its own. `name` is the collection's as last seen, for
 * a collection gone meanwhile. Resolves to the plan written, or null when
 * nothing was.
 *
 * @param {{ store: object, ctx: () => object, chapterText?: Function,
 *   collectionId: string, name?: string, members: { recordIds?: string[], passages?: object[] },
 *   before?: string | null, write?: Function }} options
 */
export async function dropIntoCollection({ store, ctx, chapterText, collectionId, name = "That collection", members, before = null, write = null }) {
  const passages = await withCopies({ ctx, chapterText }, members.passages);
  const dropped = { recordIds: [...(members.recordIds ?? [])], passages };
  let all = [];
  const plan = await (write ?? ((p) => writeOver(store, p)))((records) => {
    all = records;
    return planDrop(records, collectionId, dropped, before, { now: new Date().toISOString(), ...ctx() });
  });
  const where = plan.collection ? collectionName(plan.collection) : name;
  if (plan.gone) return (showNotice(GONE), null);
  if (plan.refused) return (showNotice(collectionTooBig(plan.refused) ? `${where} is full, so nothing was added.` : FAILED), null);
  if (plan.failed) return (showNotice(FAILED), null);
  const link = { link: collectionLink(collectionId) };
  if (!plan.changed) {
    const one = plan.asked === 1 ? oneName(dropped, all) : null;
    showNotice(one ? `${one} is in ${where} already.` : `Those are in ${where} already.`, link);
    return null;
  }
  const added = plan.added.recordIds.length + plan.added.passages.length;
  const skipped = plan.asked - added;
  const what = added === 1 ? (oneName(plan.added, all) ?? "1") : String(added);
  const entry = store.lastEntry();
  showUndo(
    `${what} added to ${where}.${skipped > 0 ? ` ${skipped} ${skipped === 1 ? "was" : "were"} there already.` : ""}`,
    () => undoEntry(entry),
    link,
  );
  return plan;
}
