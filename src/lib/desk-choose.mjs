// src/lib/desk-choose.mjs
//
// Choosing rows in a list, then acting on what is chosen (Featherboa's
// Phase 10; SITE-FEATHERBOA.md, "The Notebook," "Select, then act"; NB-08):
// in place of a row's own buttons, a click chooses the row, Ctrl (⌘ on a
// Mac) adds a row or takes it away, and Shift reaches from the row last
// chosen to this one. From the keyboard, Space adds or takes away the row
// with focus, Shift+Space reaches, and Enter chooses that row alone. In the
// Notebook's list, and in a collection's or a sheet's beside an open sheet, a
// plain click chooses the row alone too, but on a chosen row it takes it
// away, and once several are chosen it adds or takes away, as the row's tick
// box does (`clickAdds`; E335, E337). The Notebook's list was the first to
// choose this way; Study's lists of sheets and of collections followed in
// Phase 11e (NB-11; src/scripts/desk/choose-rows.js), with no tick boxes,
// where Enter opens the row instead.
//
// Pure: a choice is `{ chosen, anchor }`, the ids chosen in the list's
// order and the row a Shift reach starts from. Nothing here knows rows,
// records, or the page.

/** Nothing chosen. */
export const NOTHING = Object.freeze({ chosen: Object.freeze([]), anchor: null });

/** `ids` in the list's order (`order`), each once, leaving out any not in it. */
function inOrder(ids, order) {
  const want = new Set(ids);
  return order.filter((id) => want.has(id));
}

/**
 * The choice after a press on the row `id`.
 *
 * @param {{ chosen: readonly string[], anchor: string | null }} choice
 * @param {string} id
 * @param {{ order: readonly string[], add?: boolean, reach?: boolean }} how
 *   `order` is every row's id in the list's order, drawn or not; `add` is
 *   Ctrl or ⌘ (or Space), `reach` is Shift. Shift alone chooses the reach
 *   from the anchor and nothing else; Ctrl and Shift together add the reach
 *   to what is chosen. With no anchor in the list, a reach starts at `id`.
 * @returns {{ chosen: string[], anchor: string | null }}
 */
export function chooseRow(choice, id, { order, add = false, reach = false }) {
  if (!order.includes(id)) return { chosen: inOrder(choice.chosen, order), anchor: choice.anchor };
  if (reach) {
    const from = choice.anchor && order.includes(choice.anchor) ? order.indexOf(choice.anchor) : order.indexOf(id);
    const to = order.indexOf(id);
    const span = order.slice(Math.min(from, to), Math.max(from, to) + 1);
    const chosen = add ? inOrder([...choice.chosen, ...span], order) : span;
    return { chosen, anchor: order[from] };
  }
  if (add) {
    const chosen = choice.chosen.includes(id) ? choice.chosen.filter((x) => x !== id) : [...choice.chosen, id];
    return { chosen: inOrder(chosen, order), anchor: id };
  }
  return { chosen: [id], anchor: id };
}

/**
 * Whether a plain click on the row `id` adds it or takes it away, rather than
 * choosing it alone (E335, E337): it is chosen already, so the click lets go of it,
 * or several are, and a click that missed a tick box would lose them all.
 */
export function clickAdds(choice, id) {
  return choice.chosen.length > 1 || choice.chosen.includes(id);
}

/** Every row in `order` chosen (Ctrl+A), the anchor kept where it is in the list. */
export function chooseAll(choice, order) {
  return { chosen: [...order], anchor: choice.anchor && order.includes(choice.anchor) ? choice.anchor : order[0] ?? null };
}

/**
 * The choice kept to the rows still in the list (`order`): a filter that
 * hides a chosen row takes it out, so nothing out of sight is acted on. The
 * anchor goes with its row. The same object when nothing changed.
 */
export function keepChosen(choice, order) {
  const chosen = inOrder(choice.chosen, order);
  const anchor = choice.anchor && order.includes(choice.anchor) ? choice.anchor : null;
  if (anchor === choice.anchor && chosen.length === choice.chosen.length) return choice;
  return { chosen, anchor };
}

/**
 * Where focus goes once the rows `gone` are deleted: the first row after
 * the last of them that stays, else the nearest before it that stays, else
 * null. `order` is every row's id in the list's order.
 */
export function focusAfter(order, gone) {
  const out = new Set(gone);
  const last = order.reduce((at, id, i) => (out.has(id) ? i : at), -1);
  if (last < 0) return null;
  const stays = (id) => !out.has(id);
  return order.slice(last + 1).find(stays) ?? order.slice(0, last).reverse().find(stays) ?? null;
}

/**
 * The keyboard's Delete key, which asks Delete… of what is chosen (E275):
 * Delete, or Backspace (a Mac keyboard's "delete"), alone or with ⌘, never
 * while composing. With Ctrl, Alt, or Shift it is something else's.
 */
export const isDeleteKey = (e) =>
  (e.key === "Delete" || e.key === "Backspace") && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.isComposing;

/** "3 chosen." */
export const chosenWords = (n) => `${n} chosen`;

/**
 * What follows "1 chosen" while one row is (Q437; BVJ, 2026-12-02): nothing
 * else on the screen says more can be. `modifier` is undo-bar.js's, "Ctrl" or
 * "⌘". For the eye alone: a screen reader hears the count.
 */
export const addsMoreWords = (modifier) => `· ${modifier} or Shift adds more`;
