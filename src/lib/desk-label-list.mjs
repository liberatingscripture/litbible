// src/lib/desk-label-list.mjs
//
// The words and rules of Study's page of labels (E338; BVJ, 2026-12-29:
// “build the Labels row in the sidebar”): what each row says a label is on,
// what can be done with the labels chosen, and what Delete… asks, says, and
// writes. The page draws them (src/scripts/desk/labels-pane.js), as the lists
// of sheets and of collections draw theirs (desk-list-choice.mjs).
//
// - **A row counts by kind**: "4 saved passages, 1 saved footnote," or "Not
//   used yet." The kinds are LABELED_KINDS' alone (E149, E324).
// - **The commands**: Open (the Notebook with only what carries the label),
//   Rename…, and Add all to collection…, each on one label, and Delete…, on
//   any number.
// - **Delete… asks**, as every list's does. Where a collection's rule uses a
//   label it asks what becomes of the rule instead (D13, step 5): "Advent is
//   used by Advent series. Keep its 3 saved passages there?" Kept, the rule
//   becomes the items it holds, in the same change that deletes the label, so
//   one Ctrl+Z brings both back.
//
// Pure: records in, words and plans out.

import { collectionName, labelRecords, planLabelRulesToItems, rulesUsing } from "./desk-collections.mjs";
import { LABELED_KINDS, labelMap, planDeleteLabel } from "./desk-labels.mjs";
import { OPEN_ONE, statesOf } from "./desk-list-choice.mjs";

const NOUNS = Object.freeze({
  savedPassage: ["saved passage", "saved passages"],
  footnotePin: ["saved footnote", "saved footnotes"],
});

/** A labeled kind's plural, as "Add all saved passages labeled Advent…" says it. */
export const kindWords = (kind) => NOUNS[kind][1];

const counted = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;
/** "Advent," "Advent and Lent," "Advent, Lent, and Pentecost." */
const listed = (words) => (words.length < 3 ? words.join(" and ") : `${words.slice(0, -1).join(", ")}, and ${words[words.length - 1]}`);

/**
 * How many records of each labeled kind carry each label, by the label's
 * shown id: `{ savedPassage: 4, footnotePin: 1 }`. A label on nothing isn't in
 * the map (`usesOf` reads it as none).
 */
export function labelUses(records) {
  const labels = labelMap(records);
  const uses = new Map();
  for (const r of records) {
    if (!LABELED_KINDS.includes(r?.kind)) continue;
    for (const id of new Set((r.labels ?? []).map((x) => labels.get(x)?.id).filter(Boolean))) {
      if (!uses.has(id)) uses.set(id, {});
      const of = uses.get(id);
      of[r.kind] = (of[r.kind] ?? 0) + 1;
    }
  }
  return uses;
}

/** The kinds a label is on, in order, each with how many: `[["savedPassage", 4], ["footnotePin", 1]]`. */
export const usesOf = (uses, id) => LABELED_KINDS.map((k) => [k, uses.get(id)?.[k] ?? 0]).filter(([, n]) => n > 0);

/** A label's row's small line. */
export function labelLine(uses, id) {
  return usesOf(uses, id).map(([k, n]) => counted(n, NOUNS[k])).join(", ") || "Not used yet";
}

/** The commands at the end of the page's head row while labels are chosen, in order. */
export const LABEL_COMMANDS = Object.freeze([
  { key: "open", label: "Open" },
  { key: "rename", label: "Rename…", popup: "dialog" },
  { key: "collect", label: "Add all to collection…", popup: "dialog" },
  { key: "delete", label: "Delete…" },
]);

/** What the commands can do with the chosen labels (`uses` is labelUses'). */
export function labelCommandsFor(chosen, uses) {
  const list = chosen ?? [];
  const one = list.length === 1 ? list[0] : null;
  return statesOf(LABEL_COMMANDS, list, {
    open: one ? null : OPEN_ONE,
    rename: one ? null : "Rename works on one at a time.",
    collect: !one ? "Add all to collection works on one label at a time." : usesOf(uses, one.id).length ? null : "Nothing has this label yet.",
    delete: null,
  });
}

/**
 * What the rules using any of `ids` hold, by kind: the count of each kind a
 * rule names, a record under two of the labels counted once.
 */
function heldBy(records, ids) {
  const held = new Map();
  for (const id of ids) {
    for (const { rule } of rulesUsing(records, id)) {
      const kind = rule.match.kind;
      if (!held.has(kind)) held.set(kind, new Set());
      for (const r of labelRecords(records, id, kind)) held.get(kind).add(r.id);
    }
  }
  return LABELED_KINDS.filter((k) => held.has(k)).map((k) => [k, held.get(k).size]);
}

/**
 * Delete…'s question over the chosen labels, and its answers: one, Delete, or,
 * where a collection's rule uses any of them, whether what the rules hold
 * stays in the collections (`keep`).
 *
 * @param {object[]} records the notebook
 * @param {{ id: string, name: string }[]} labels
 * @returns {{ question: string, answers: { label: string, keep: boolean }[] | null }}
 *   `answers` null is the plain question.
 */
export function labelDeleteWords(records, labels) {
  const one = labels.length === 1 ? labels[0] : null;
  const used = labels.filter((l) => rulesUsing(records, l.id).length);
  if (used.length) {
    const where = [...new Map(used.flatMap((l) => rulesUsing(records, l.id)).map(({ collection }) => [collection.id, collectionName(collection)])).values()];
    const all = heldBy(records, used.map((l) => l.id));
    const some = all.filter(([, n]) => n > 0);
    const shown = some.length ? some : all;
    const total = all.reduce((sum, [, n]) => sum + n, 0);
    // One alone reads "its saved passage"; beside another kind each takes its number.
    const word = ([k, n]) => (n === 1 && shown.length === 1 ? NOUNS[k][0] : counted(n, NOUNS[k]));
    const lead = one ? "" : `Delete the ${labels.length} labels?`;
    return {
      question: `${lead}${lead && " "}${listed(used.map((l) => l.name))} ${used.length === 1 ? "is" : "are"} used by ${listed(where)}. Keep ${used.length === 1 ? "its" : "their"} ${shown.map(word).join(" and ")} there?`,
      answers: [
        { label: total === 1 ? "Yes, keep it" : "Yes, keep them", keep: true },
        { label: `No, just delete the ${one ? "label" : "labels"}`, keep: false },
      ],
    };
  }
  const ids = new Set(labels.map((l) => l.id));
  const map = labelMap(records);
  const on = LABELED_KINDS.map((k) => [k, records.filter((r) => r?.kind === k && (r.labels ?? []).some((x) => ids.has(map.get(x)?.id))).length]).filter(([, n]) => n > 0);
  const total = on.reduce((sum, [, n]) => sum + n, 0);
  const comes = total
    ? ` ${one ? "It comes" : "They come"} off ${on.map(([k, n]) => counted(n, NOUNS[k])).join(" and ")}, which ${total === 1 ? "stays" : "stay"} in your Notebook.`
    : "";
  const subject = one ? `label “${one.name}”` : `${labels.length} labels`;
  const asked = `Delete the ${subject}?`;
  return { question: asked + comes, answers: null };
}

/**
 * Delete the labels in one plan: each comes off every record that carries it
 * and goes to the trash (`planDeleteLabel`), and with `keep` the rules that
 * use it become the records they hold first. A label already gone is passed
 * over; with none left, `{ ok: false, reason: "missing" }`. `said` is what the
 * undo bar says after.
 *
 * @returns {{ ok: true, plan: { put: object[], remove: string[] }, said: string } | { ok: false, reason: "missing" }}
 */
export function planDeleteLabels(records, ids, { keep = false } = {}, ctx) {
  let now = [...records];
  const put = new Map();
  const remove = new Set();
  const names = [];
  const items = new Set();
  const kinds = new Set();
  const turned = new Set();
  const full = new Set();
  for (const id of ids) {
    const name = labelMap(now).get(id)?.name;
    const gone = planDeleteLabel(now, id, ctx);
    if (!gone.ok) continue;
    names.push(name);
    const rules = keep ? planLabelRulesToItems(now, id, ctx) : { put: [], refused: [] };
    if (rules.put.length) for (const [k] of heldBy(now, [id])) kinds.add(k);
    for (const c of rules.put) turned.add(c.id);
    for (const c of rules.refused) full.add(c);
    for (const r of gone.plan.put) if (r.kind !== "trash") items.add(r.id);
    const changed = new Map([...rules.put, ...gone.plan.put].map((r) => [r.id, r]));
    for (const [key, r] of changed) put.set(key, r);
    for (const key of gone.plan.remove) remove.add(key);
    // The next label is planned over the notebook as this one leaves it.
    now = [...now.filter((r) => !remove.has(r?.id) && !changed.has(r?.id)), ...changed.values()];
  }
  if (!names.length) return { ok: false, reason: "missing" };
  const one = names.length === 1;
  const said = [`${one ? `Label “${names[0]}”` : `${names.length} labels`} deleted.`];
  if (items.size) said.push(`${one ? "It was" : "They were"} on ${counted(items.size, ["item", "items"])}.`);
  if (turned.size) said.push(`${one ? "Its" : "Their"} ${LABELED_KINDS.filter((k) => kinds.has(k)).map(kindWords).join(" and ")} stay in the collections that used ${one ? "it" : "them"}.`);
  if (full.size) {
    said.push(`${full.size === 1 ? "1 collection was" : `${full.size} collections were`} full, so ${full.size === 1 ? "its" : "their"} rule stays and says the label is gone.`);
  }
  return { ok: true, plan: { put: [...put.values()], remove: [...remove] }, said: said.join(" ") };
}
