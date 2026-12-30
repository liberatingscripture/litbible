// src/scripts/desk/choose-rows.js
//
// Choosing a list's rows, then acting on them (Featherboa's Phase 11e;
// SITE-FEATHERBOA.md, "Select, then act": "The sheets' and collections' lists
// work the same way"; NB-08, NB-11). The rules are desk-choose.mjs's; this is
// the press, the keys, and the Tab stop, one way for every list whose rows are
// `[role="option"][data-key]` in a `role="listbox"`: the tabs beside a sheet
// (sheets/offer-rows.js) and Study's lists of sheets, of collections, and of
// labels (sheets/my-sheets.js, collections/collection-list.js,
// labels-pane.js). The Notebook's list
// (notebook-list.js) chose rows first and keeps its own copy.
//
// - **A press chooses**: a click chooses the row alone, Ctrl (⌘) adds it or
//   takes it away, and Shift reaches from the row last chosen. A list may
//   give Enter and a double-click an act of their own (`open`): the lists of
//   sheets and collections open the row, as their Open command does (E286;
//   BVJ, 2026-12-08: a press that opened left no way to choose without
//   knowing to hold Ctrl).
// - **With tick boxes** (`ticks`; E337, the Notebook's way, E335): the tabs
//   beside a sheet. A click on a chosen row lets go of it, and while any row
//   is chosen each has a tick box (`rowTick`, dom.js; `data-choosing` on the
//   list), which adds it or takes it away; once several are chosen a click
//   anywhere on a row does. The lists of sheets and collections have none:
//   their bar has Choose all and Clear in view.
// - **From the keyboard**: the arrows, Home, and End move; Space adds or
//   takes away, Shift with an arrow or Space reaches, Ctrl+A chooses every
//   row, and Escape takes the choice away. Where the list gives `remove`,
//   the Delete key (or Backspace, a Mac's "delete") asks Delete… of what is
//   chosen, a row with focus and nothing chosen chosen first (E275).
// - **One row takes Tab**: the one the keyboard was on, else the first
//   chosen, else the first. A row given focus from outside (a list drawn
//   again puts focus back by its key) becomes it.
// - **A row `aria-disabled` takes focus but is never chosen.**
// - **Choosing changes attributes and words only**, so nothing here takes a
//   node out of the page while the reader types (SH-39).
//
// `choiceBar` is what the lists of sheets and collections show at the end of
// their head row while rows are chosen, as the Notebook's row shows its
// commands: "3 chosen," each command (unavailable with its reason where it
// can't act, as the kit's are), Choose all, and Clear, with "· Ctrl or Shift
// adds more" after the count while one row is chosen (Q437), where those
// words add no line to the row. `askDelete` is their Delete…, asked just
// above the first row chosen (`placeAsk`, E275) and written in one change, as
// the Notebook's is.

import { NOTHING, addsMoreWords, chooseAll, chooseRow, chosenWords, clickAdds, isDeleteKey, keepChosen } from "../../lib/desk-choose.mjs";
import { DELETE_FAILED } from "../../lib/desk-list-choice.mjs";
import { planDelete, planWrite } from "../../lib/desk-store-core.mjs";
import { openAskInPlace, placeAsk } from "./ask-in-place.js";
import { make, scroller, setWords } from "./dom.js";
import { undoEntry } from "./history.js";
import { showUndo, undoModifier } from "./undo-bar.js";
import { setTip } from "../tip.js";

const OPTION = '[role="option"]';

/** The row a key press or a press landed in, or null. */
const rowIn = (e) => (e.target instanceof Element ? e.target.closest(OPTION) : null);

/**
 * Choosing `list`'s rows.
 *
 * @param {{ list: HTMLElement, onChange?: (choice: { chosen: string[], anchor: string | null }) => void,
 *   open?: ((key: string, e: Event) => boolean) | null, ticks?: boolean,
 *   choice?: { chosen: readonly string[], anchor: string | null },
 *   remove?: ((row: HTMLElement) => void) | null }} options
 *   `onChange` hears every draw, so the list can show what is chosen; `open`
 *   is what Enter and a double-click do (with no Ctrl, ⌘, or Shift), which
 *   returns true when it acted, else Enter chooses the row alone; `ticks`
 *   gives a click the Notebook's way, for a list whose rows hold a tick box
 *   (dom.js's `rowTick`);
 *   `choice` is a choice to start from (one kept over a list drawn again);
 *   `remove` is the Delete key's act, given the row the key was pressed on.
 * @returns {{ readonly choice: { chosen: string[], anchor: string | null },
 *   setOrder: (order: string[]) => void, draw: () => void, all: () => void, clear: () => void,
 *   focusRow: (key: string) => void, refocus: () => void, focused: () => string | null }}
 *   `setOrder` takes the keys that can be chosen, in the list's order, keeping
 *   what is still chosen; `draw` shows the choice; `refocus` puts focus on the
 *   row the keyboard was on, else the first.
 */
export function chooseRows({ list, onChange = () => {}, open = null, ticks = false, choice: start = NOTHING, remove = null }) {
  let order = [];
  let choice = start;
  let focusAt = null; // the row the keyboard is on

  const rowEls = () => [...list.querySelectorAll(OPTION)];
  const rowEl = (key) => (key ? list.querySelector(`${OPTION}[data-key="${CSS.escape(key)}"]`) : null);

  /** The rows' state and the Tab stop, then the list's own drawing. Attributes and words only. */
  function draw() {
    const on = new Set(choice.chosen);
    const drawn = rowEls();
    for (const node of drawn) {
      const sel = String(on.has(node.dataset.key));
      if (node.getAttribute("aria-selected") !== sel) node.setAttribute("aria-selected", sel);
      const box = ticks ? node.querySelector(".kit-check") : null;
      if (box) box.checked = on.has(node.dataset.key);
    }
    if (ticks && list.hasAttribute("data-choosing") !== on.size > 0) holdRow(() => list.toggleAttribute("data-choosing", on.size > 0));
    tabStop(rowEl(focusAt) ?? rowEl(choice.chosen[0]) ?? drawn[0] ?? null);
    onChange(choice);
  }

  /** Runs `change`, which may wrap rows anew, and keeps the row last pressed where it was, under the pointer. */
  function holdRow(change) {
    const node = rowEl(focusAt);
    const before = node?.getBoundingClientRect().top;
    change();
    const moved = node ? node.getBoundingClientRect().top - before : 0;
    const box = moved ? scroller(node) : null;
    if (box) box.scrollTop += moved;
  }

  function tabStop(stop) {
    for (const node of rowEls()) {
      const t = node === stop ? 0 : -1;
      if (node.tabIndex !== t) node.tabIndex = t;
    }
  }

  function press(key, { add = false, reach = false } = {}) {
    if (!key || !order.includes(key)) return;
    focusAt = key;
    choice = chooseRow(choice, key, { order, add, reach });
    draw();
  }

  function focusRow(key) {
    const node = rowEl(key);
    if (!node) return;
    focusAt = key;
    tabStop(node);
    node.focus();
  }

  function all() {
    choice = chooseAll(choice, order);
    draw();
  }

  function clear() {
    choice = NOTHING;
    draw();
  }

  /** Enter or a double-click: the list's own act, else the row chosen alone. */
  function openPress(node, e) {
    const key = node.dataset.key;
    focusAt = key;
    if (open?.(key, e)) return;
    if (node.getAttribute("aria-disabled") !== "true") press(key);
  }

  // A press on a row chooses it; a link in it is the link's.
  list.addEventListener("click", (e) => {
    const node = rowIn(e);
    if (!node || e.target.closest("a")) return;
    const key = node.dataset.key;
    const byTick = ticks && (Boolean(e.target.closest(".desk-nb__tick")) || (!e.shiftKey && clickAdds(choice, key)));
    const add = e.ctrlKey || e.metaKey || byTick;
    if (node.getAttribute("aria-disabled") !== "true") press(key, { add, reach: e.shiftKey });
    focusAt = node.dataset.key;
    node.focus({ preventScroll: true });
  });
  // A double-click opens, where the list opens rows; its two clicks chose the row first.
  list.addEventListener("dblclick", (e) => {
    const node = rowIn(e);
    if (!node || !open || e.target.closest("a") || e.ctrlKey || e.metaKey || e.shiftKey) return;
    openPress(node, e);
  });
  // Shift-click reaches rather than selecting the words between.
  list.addEventListener("mousedown", (e) => {
    if (e.shiftKey && rowIn(e)) e.preventDefault();
  });
  list.addEventListener("focusin", (e) => {
    const node = rowIn(e);
    if (!node) return;
    focusAt = node.dataset.key;
    if (node.tabIndex !== 0) tabStop(node);
  });
  list.addEventListener("keydown", (e) => {
    const node = rowIn(e);
    if (!node || e.isComposing) return;
    const drawn = rowEls();
    const i = drawn.indexOf(node);
    const add = e.ctrlKey || e.metaKey;
    const step = (to) => {
      const target = drawn[Math.max(0, Math.min(drawn.length - 1, to))];
      if (!target) return;
      e.preventDefault();
      if (e.shiftKey && target.getAttribute("aria-disabled") !== "true") press(target.dataset.key, { reach: true, add });
      focusRow(target.dataset.key);
    };
    if (e.key === "ArrowDown") step(i + 1);
    else if (e.key === "ArrowUp") step(i - 1);
    else if (e.key === "Home") step(0);
    else if (e.key === "End") step(drawn.length - 1);
    else if (e.key === " ") {
      e.preventDefault();
      if (node.getAttribute("aria-disabled") !== "true") press(node.dataset.key, e.shiftKey ? { reach: true, add } : { add: true });
    } else if (e.key === "Enter") {
      e.preventDefault();
      openPress(node, e);
    } else if ((e.key === "a" || e.key === "A") && add) {
      e.preventDefault();
      all();
    } else if (e.key === "Escape" && choice.chosen.length) {
      e.preventDefault();
      e.stopPropagation();
      clear();
    } else if (remove && isDeleteKey(e)) {
      e.preventDefault();
      if (!choice.chosen.length && node.getAttribute("aria-disabled") !== "true") press(node.dataset.key, { add: true });
      if (choice.chosen.length) remove(node);
    }
  });

  return {
    get choice() {
      return choice;
    },
    setOrder(next) {
      order = [...next];
      choice = keepChosen(choice, order);
    },
    draw,
    all,
    clear,
    focusRow,
    refocus() {
      (rowEl(focusAt) ?? rowEls()[0])?.focus({ preventScroll: true });
    },
    focused: () => focusAt,
  };
}

/**
 * The head row's part while rows are chosen: "3 chosen," the commands, Choose
 * all, and Clear. Hidden while nothing is; its live region (`live`), which the
 * list keeps in the page however the bar shows, says the count as it changes.
 *
 * @param {{ id: string, commands: readonly { key: string, label: string, popup?: string }[],
 *   onRun: (key: string, button: HTMLButtonElement) => void, onAll: () => void, onClear: () => void,
 *   keys?: ((name: string) => string) | null }} options
 *   `id` names the commands' hidden reasons, one per list; `onRun` runs a
 *   command that can act (one that can't says its reason instead); `keys`
 *   gives each button a focus key (`choice-<key>`, `choice-all`,
 *   `choice-clear`), for a list drawn again at every change, which puts focus
 *   back by its key.
 * @returns {{ el: HTMLElement, live: HTMLElement,
 *   draw: (states: { key: string, ok: boolean, reason: string | null }[], n: number, all: number) => void,
 *   button: (key: string) => HTMLButtonElement | undefined,
 *   run: (key: string, trigger: HTMLElement) => void }}
 *   `draw` takes how many are chosen and how many could be: Choose all is
 *   gone once they are the same. `run` is a command asked for another way
 *   (the Delete key), said as a press is where it can't act.
 */
// The kit's level of each command in the bar (BVJ, 2026-12-08): Open is the
// one filled button, Delete… keeps the kit's red words, and every other
// command, Choose all and Clear among them, is tinted. Delete… is as likely
// as they are, so its red words lie on the red tint, a level up from plain
// (BVJ, 2026-12-19: "delete would be secondary"; E327).
const levelOf = (key) => (key === "open" ? "kit-btn--filled" : key === "delete" ? "kit-btn--danger-tinted" : "kit-btn--tinted");

export function choiceBar({ id, commands, onRun, onAll, onClear, keys = null }) {
  const el = make("div", "desk-choice");
  el.hidden = true;
  const count = make("span", "desk-choice__count");
  count.setAttribute("aria-hidden", "true"); // the live region says it
  const adds = make("span", "desk-choice__adds", addsMoreWords(undoModifier()));
  adds.setAttribute("aria-hidden", "true");
  const live = make("span", "sr-only");
  live.setAttribute("aria-live", "polite");
  const reasons = make("span", "sr-only");
  const byKey = new Map();
  let states = [];
  for (const c of commands) {
    const b = make("button", `kit-btn ${levelOf(c.key)} desk-choice__command`, c.label);
    b.type = "button";
    b.dataset.command = c.key;
    if (keys) b.dataset.focusKey = keys(`choice-${c.key}`);
    if (c.popup) b.setAttribute("aria-haspopup", c.popup);
    const why = make("span", null, "");
    why.id = `${id}-${c.key}`;
    reasons.append(why);
    b.addEventListener("click", () => run(c.key, b));
    byKey.set(c.key, b);
  }
  /** A command that can act runs; one that can't says its reason, as the Notebook's commands say theirs (the tip shows it to a mouse). */
  function run(key, trigger) {
    const s = states.find((x) => x.key === key);
    if (!s?.ok) {
      if (s?.reason) setWords(live, s.reason);
      return;
    }
    onRun(key, trigger);
  }

  const every = make("button", `kit-btn ${levelOf("all")} desk-choice__all`, "Choose all");
  const clear = make("button", `kit-btn ${levelOf("clear")} desk-choice__clear`, "Clear");
  for (const [b, name, act] of [[every, "choice-all", onAll], [clear, "choice-clear", onClear]]) {
    b.type = "button";
    if (keys) b.dataset.focusKey = keys(name);
    b.addEventListener("click", () => act());
  }
  el.append(count, adds, ...byKey.values(), every, clear, reasons);

  // The words after the count show while one row is chosen, where the row is
  // no taller with them than without, at every width the pane takes.
  let one = false;
  let watch = null;
  function fitAdds() {
    adds.hidden = !one;
    if (!one) return;
    const tall = el.offsetHeight;
    adds.hidden = true;
    if (el.offsetHeight === tall) adds.hidden = false;
  }

  /** Show `n` chosen, of `all` there are, and each command's state. */
  function draw(next, n, all) {
    states = next;
    one = n === 1;
    if (el.hidden !== (n === 0)) el.hidden = n === 0;
    if (every.hidden !== n >= all) every.hidden = n >= all;
    if (!watch && el.parentElement && typeof ResizeObserver === "function") {
      watch = new ResizeObserver(fitAdds);
      watch.observe(el.parentElement);
    }
    setWords(count, n ? chosenWords(n) : "");
    setWords(live, n ? chosenWords(n) : "");
    for (const s of states) {
      const b = byKey.get(s.key);
      if (!b) continue;
      const why = reasons.querySelector(`#${CSS.escape(`${id}-${s.key}`)}`);
      setWords(why, s.reason ?? "");
      if (s.ok || !n) {
        b.removeAttribute("aria-disabled");
        b.removeAttribute("aria-describedby");
        setTip(b, "");
      } else {
        b.setAttribute("aria-disabled", "true");
        b.setAttribute("aria-describedby", why.id);
        setTip(b, s.reason ?? "");
      }
    }
    fitAdds();
  }

  return { el, live, draw, button: (key) => byKey.get(key), run };
}

/**
 * Delete… on chosen rows: asked in `slot` (ask-in-place.js: Cancel first,
 * Escape cancels), then every record deleted in one change (`planDelete`, as
 * the Notebook's are), so one Ctrl+Z, or the bar's Undo, brings them all
 * back, and the undo bar says `words.done`. A write that fails leaves the
 * question, saying so.
 *
 * @param {{ slot: HTMLElement, store: object, ctx: () => object, records: object[],
 *   words: { question: string, confirm: string, done: string },
 *   onCancel: () => void, onDone: () => void,
 *   list?: HTMLElement, home?: (slot: HTMLElement) => void }} options
 *   `onCancel` runs after Cancel or Escape, `onDone` once they are deleted,
 *   each after the question is put away; `ctx` is the notebook's write context.
 *   With `list`, the question stands just above its first row chosen, or where
 *   `home` puts it when none is drawn (E275).
 */
export function askDelete({ slot, store, ctx, records, words, onCancel, onDone, list = null, home = null }) {
  const ids = records.map((r) => r.id);
  const close = () => {
    slot.replaceChildren();
    slot.hidden = true;
  };
  slot.hidden = false;
  if (list && home) placeAsk(slot, list, home);
  openAskInPlace({
    slot,
    question: words.question,
    confirm: words.confirm,
    failed: DELETE_FAILED,
    onCancel: () => {
      close();
      onCancel();
    },
    onConfirm: async () => {
      let removed = 0;
      try {
        await store.change(async ({ all }) => {
          const now = await all();
          const put = [];
          const remove = [];
          for (const id of ids) {
            const r = now.find((x) => x.id === id);
            if (!r || r.kind === "trash") continue;
            const plan = planDelete(r, ctx());
            put.push(...plan.put);
            remove.push(...plan.remove);
          }
          removed = remove.length;
          return removed ? planWrite({ put, remove }) : null;
        });
      } catch (err) {
        console.error("Study: the chosen rows weren't deleted", err);
        return false;
      }
      // Read before anything else can write: the bar's Undo takes back exactly this change (history.js).
      const entry = removed ? store.lastEntry() : null;
      if (entry) showUndo(words.done, () => undoEntry(entry));
      return true;
    },
    onDone: () => {
      close();
      onDone();
    },
  });
}
