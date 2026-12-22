// src/lib/desk-label-rules.mjs
//
// "Add every saved passage labeled Lent automatically," and since E324's part
// C "every saved footnote labeled Lent" in a footnote's Save (Q415, which BVJ asked
// of the bookmark window, 2026-12-01: "as well as the ability to have it auto
// add to collections from that dialogue"; labels and their rules moved to
// saved passages with E324). Under each label ticked, a box for each
// collection: ticked, the collection gains the rule; unticked, it loses it,
// and what the rule held stays as items (`ruleToItems`), so nothing the
// reader saw there goes. The verse menu's Save and a saved passage's Edit…
// both offer them (desk/label-rules.js draws them; BVJ, 2026-12-12: “should
// be included from the beginning”), and this plans what they write, inside
// the save's own transaction, so the saved passage, the labels made, and
// the rules are one step back.

import { collectionTooBig } from "./desk-collection-format.mjs";
import {
  addRule,
  collectionName,
  collectionRows,
  planCollectionChange,
  ruleAddedWords,
  ruleFor,
  ruleRecords,
  ruleStoppedWords,
  ruleToItems,
  ruleWords,
} from "./desk-collections.mjs";
import { numberWord } from "./desk-wording.mjs";

/**
 * The collections' writes for the rule boxes a reader changed.
 *
 * @param {object[]} after the notebook as the save leaves it: the saved
 *   passage as written and any label it made, in place of what was there
 * @param {{ label: { key: string, name: string }, collectionId: string, on: boolean, kind?: string }[]} asks
 *   the boxes changed, each under a label still ticked, `kind` the rule's
 *   ("savedPassage", the default, or "footnotePin": E324's part C)
 * @param {Map<string, string>} labelIds each label key's id once the save is
 *   written (planSaveChoices's `labelIds`), so a label made at this Save works
 * @param {{ now: string, client: string, contentVersion: string }} stamp
 * @returns {{ put: object[], changed: { id: string, where: string, on: boolean, count: number, words: object }[], refused: string | null }}
 *   `refused` says why nothing may be written (a collection full, or past
 *   changing here); a collection deleted meanwhile is passed over.
 */
export function planLabelRules(after, asks, labelIds, stamp) {
  const put = [];
  const changed = [];
  const byCollection = new Map();
  for (const ask of asks ?? []) {
    const label = labelIds?.get(ask.label.key);
    if (!label) continue;
    if (!byCollection.has(ask.collectionId)) byCollection.set(ask.collectionId, []);
    const kind = ask.kind ?? "savedPassage";
    const words = ruleWords({ kind, label: { name: ask.label.name } });
    byCollection.get(ask.collectionId).push({ match: { kind, label }, on: ask.on, words });
  }
  for (const [id, wanted] of byCollection) {
    const said = [];
    const plan = planCollectionChange(after, id, (c) => {
      let next = c;
      for (const ask of wanted) {
        if (ask.on) {
          const before = next;
          next = addRule(next, ask.match, after, stamp);
          if (next !== before) said.push({ on: true, words: ask.words, count: ruleRecords(after, ask.match).length });
          continue;
        }
        const rule = ruleFor(next, ask.match, after);
        if (!rule) continue;
        const count = collectionRows(next, after).rules.find((info) => info.member.id === rule.id)?.records.length ?? 0;
        next = ruleToItems(next, rule.id, after, stamp);
        said.push({ on: false, words: ask.words, count });
      }
      return next;
    });
    if (plan.refused) {
      const name = collectionName(after.find((r) => r?.id === id));
      const refused = collectionTooBig(plan.refused)
        ? `${name} is full, so nothing was saved.`
        : `${name} couldn’t be changed, so nothing was saved.`;
      return { put: [], changed: [], refused };
    }
    if (!plan.changed) continue;
    put.push(...plan.put);
    for (const s of said) changed.push({ ...s, id, where: collectionName(plan.collection) });
  }
  return { put, changed, refused: null };
}

/**
 * What the undo bar adds for the rules a save changed (`changed`, from
 * planLabelRules): the rule's own sentence when there is one, with its
 * collection's link; else how many collections changed.
 *
 * @returns {{ words: string, link: string | null }}
 */
export function rulesSaid(changed) {
  if (!changed?.length) return { words: "", link: null };
  if (changed.length === 1) {
    const [r] = changed;
    return { words: r.on ? ruleAddedWords(r.count, r.words, r.where) : ruleStoppedWords(r.count, r.words, r.where), link: r.id };
  }
  const ids = [...new Set(changed.map((r) => r.id))];
  if (ids.length === 1) return { words: `Rules changed in ${changed[0].where}.`, link: ids[0] };
  return { words: `Rules changed in ${numberWord(ids.length)} collections.`, link: null };
}
