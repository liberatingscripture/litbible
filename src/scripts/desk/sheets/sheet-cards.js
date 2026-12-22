// src/scripts/desk/sheets/sheet-cards.js
//
// A sheet's parts as cards in the sheet editor (STUDY-DESK.md, S1): the card
// around each part's body (its header with Move and Remove, the gap under it
// with its "Add" pill), dragging cards into order, and keeping the cards in
// line with the sheet as it changes, rebuilding only a card whose part
// changed and never the one being typed in. Cut from sheet-editor.js (Audit
// 8, LG8-8), which hands in, as `host`, what a card needs from it: the sheet
// and whether it can be changed, the open passage form, the moves and the
// removal, the gap's menu and the line on a part changed in another tab.
// What each kind of part holds is part-cards.js (`cardBody`, `cardTools`),
// given the editor's `cardHost`. A tab beside the sheet offers parts by a
// drag (`wireOffers`, Featherboa's Phase 11e: a collection's rows), which
// the page shows with the same green line a card's drag does.
//
// No module imports sheet-editor.js (LG8-6), so what both need lives here:
// `TYPE_NAMES` and `headingOf`.

import { iconNode } from "../../../lib/icons.mjs";
import { MODULE_TYPES } from "../../../lib/desk-sheet-format.mjs";
import { copiesPart, duplicateWhy } from "../../../lib/desk-sheets.mjs";
import { movedUnderReader } from "../../../lib/desk-sheet-tabs.mjs";
import { passageLabel, passageReference } from "../../../lib/desk-sheet-passages.mjs";
import { buttons, describe, make, setWords } from "../dom.js";
import { unavailableSentences } from "../menu-reasons.js";
import { cardBody, cardTools, promptOf } from "./part-cards.js";
import { heldOffer, takeOffer } from "./sheet-offers.js";
import { setTip } from "../../tip.js";

const button = buttons("desk-sheet__btn");

/** What each kind of part is called. */
export const TYPE_NAMES = {
  passage: "Passage",
  text: "Text",
  question: "Question",
  space: "Space to write",
  keyTerms: "Key terms",
  pageBreak: "Page break",
};

/** A text part holding one heading and nothing else. */
const LONE_HEADING = /^<h[1-6]>[^<]*<\/h[1-6]>$/;

/** A text part's opening heading ("Opening", "The text"), or null: what the gap's pill and its form call the part. */
export const headingOf = (m) => (m?.type === "text" && typeof m.html === "string" && /^<h[1-6]>([^<]*)<\/h[1-6]>/.exec(m.html)?.[1]?.replace(/\s+/g, " ").trim()) || null;

/**
 * The prompt a text part shows under its heading (SH5-2, SH5-4): its own
 * `prompt` while its text is exactly one heading and the part after it isn't
 * a passage (which fills it, as the reading part's passage does); else "".
 * An empty part shows its prompt as the placeholder instead.
 */
function headingPrompt(m, next) {
  if (m?.type !== "text" || typeof m.html !== "string" || !LONE_HEADING.test(m.html)) return "";
  if (next?.type === "passage") return "";
  return promptOf(m, "prompt");
}

const json = (x) => JSON.stringify(x);
/** What a card's head shows, which a body's in-place update doesn't redraw. */
const headKey = (m) => json([m.type, m.leaderOnly === true, m.minutes ?? null, m.type === "passage" ? passageReference(m) : null]);
/** The part of it the head can't redraw in place (`setHead` shows the rest). */
const fixedKey = (m) => json([m.type, m.type === "passage" ? passageReference(m) : null]);

/** The controls in a card's header, in order. */
function headControls(cardEl) {
  return [...(cardEl.querySelector(".desk-sheet__module-head")?.querySelectorAll("button, input, select, a[href]") ?? [])];
}

/** Which of a card's header controls has focus, by its place, or null. */
function focusedHeadControl(cardEl) {
  const at = headControls(cardEl).indexOf(document.activeElement);
  return at < 0 ? null : at;
}

/**
 * The room a part's formatting bar leaves for its controls line (SH-10,
 * ST-60): the bar sits over the part, above that line, so the card says how
 * far above its top the line reaches, as `--sheet-head-room`. Measured on
 * the screen, in its pixels: the line keeps its size when the page is scaled
 * (--sheet-unzoom), and so does the bar, which reads the room in its own.
 */
function roomForBar(cardEl) {
  const head = cardEl.querySelector(":scope > .desk-sheet__module-head");
  if (!head || !cardEl.querySelector(".desk-rich-editor")) return;
  const room = `${Math.max(0, Math.round(cardEl.getBoundingClientRect().top - head.getBoundingClientRect().top))}px`;
  if (cardEl.style.getPropertyValue("--sheet-head-room") !== room) cardEl.style.setProperty("--sheet-head-room", room);
}

/**
 * @param {{
 *   cards: Map<string, object>,
 *   cardHost: object,
 *   idSuffix: string,
 *   sheet: () => object | null,
 *   readOnly: () => boolean,
 *   insertForm: () => ({ after: string, el: HTMLElement } | null),
 *   forgetForm: () => void,
 *   worked: (id: string) => void,
 *   move: (id: string, by: number, from: HTMLElement) => void,
 *   moveTo: (id: string, to: number) => void,
 *   remove: (id: string, name: string) => void,
 *   duplicate: (id: string, called: string, from: HTMLElement) => void,
 *   openInsertMenu: (button: HTMLElement, m: object, called: string) => void,
 *   showConflict: (card: object, m: object, from: string) => void,
 *   putOffer?: (offer: object, before: string | null) => unknown,
 * }} host
 *   `cards` is the editor's map of part id to card ({ el, inst, name, json,
 *   head, fixed, setHead, setPosition, conflict, theirs }), which this fills
 *   and empties; `worked` hears the part last focused or pressed; `moveTo` is
 *   a drop's new place; `forgetForm` drops the passage form when its card goes;
 *   `putOffer` takes what a tab beside drops on the page (`wireOffers`).
 */
export function createSheetCards(host) {
  const { cards, cardHost, idSuffix } = host;
  let list = null;
  // The part chosen on the page (Featherboa's Phase 11): the one last focused
  // or pressed, whose green bar and controls line show until another part is
  // chosen or the page is pressed outside every part.
  let chosen = null;

  /** Choose a part by its id, or none; each card says so as `data-chosen`. */
  function choose(id) {
    chosen = id ?? null;
    for (const [key, card] of cards) card.el.toggleAttribute("data-chosen", key === chosen);
  }
  // The gap pill that takes Tab (DK6-1): the one last focused, else the
  // first part's.
  let gapStop = null;
  // The controls line of the part being worked in, watched while focus is in
  // it, since a line that wraps or a larger size moves the bar above it.
  let heads = null;

  /** Measure a card's room for its bar now, and again whenever its controls line changes size. */
  function watchHead(cardEl) {
    roomForBar(cardEl);
    if (typeof ResizeObserver !== "function") return;
    heads ??= new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cardEl = entry.target.parentElement;
        if (cardEl?.isConnected) roomForBar(cardEl);
        else heads.unobserve(entry.target);
      }
    });
    const head = cardEl.querySelector(":scope > .desk-sheet__module-head");
    if (head) heads.observe(head);
  }

  function unwatchHead(cardEl) {
    const head = cardEl.querySelector(":scope > .desk-sheet__module-head");
    if (head) heads?.unobserve(head);
  }

  /** A new list for a sheet's cards, wired for dragging; the cards go in it. */
  function makeList() {
    list = make("div", "desk-sheet__modules");
    list.setAttribute("role", "list");
    list.setAttribute("aria-label", "The sheet’s parts");
    wireDrag(list);
    return list;
  }

  /** One gap pill takes Tab: the one last focused, else the first part's (DK6-1). */
  function syncGapStop() {
    const pills = [...(list?.querySelectorAll(".desk-sheet__after-btn") ?? [])];
    if (!pills.length) return;
    const owner = (b) => b.closest(".desk-sheet__module")?.dataset.moduleId;
    if (!pills.some((b) => owner(b) === gapStop)) gapStop = owner(pills[0]) ?? null;
    for (const b of pills) b.tabIndex = owner(b) === gapStop ? 0 : -1;
  }

  function buildCard(m) {
    const readOnly = host.readOnly();
    const known = MODULE_TYPES.includes(m.type);
    const card = make("div", `desk-sheet__module desk-sheet__module--${known ? m.type : "unknown"}`);
    card.setAttribute("role", "listitem");
    card.dataset.moduleId = m.id;
    card.toggleAttribute("data-chosen", chosen === m.id);
    const work = () => {
      host.worked(m.id);
      if (chosen !== m.id) choose(m.id);
    };
    card.addEventListener("focusin", work);
    card.addEventListener("pointerdown", work);
    // Where the part's formatting bar goes, kept while focus is in the part.
    card.addEventListener("focusin", () => watchHead(card));
    card.addEventListener("focusout", (e) => {
      if (!card.contains(e.relatedTarget)) unwatchHead(card);
    });
    const head = make("div", "desk-sheet__module-head");
    const grip = make("span", "desk-sheet__grip");
    grip.setAttribute("aria-hidden", "true");
    grip.title = "Drag to move";
    grip.append(iconNode("grip"));
    const label = make("span", "desk-sheet__module-name", known ? TYPE_NAMES[m.type] : "Made by a newer version of the LIT");
    if (m.type === "passage") label.textContent = passageLabel(m);
    // A sheet that can't be changed here (a newer version's, or one someone
    // shared) has nothing to drag, so its parts show no grip.
    head.append(...(readOnly ? [] : [grip]), label);

    const tools = make("div", "desk-sheet__module-tools");
    const name = label.textContent;
    // What the gap's pill, its menu and its form call the part: a text part's
    // heading when it has one ("Add a passage after Reading"), else its kind.
    const called = headingOf(m) ?? name;
    let up = null;
    let down = null;
    let top = null;
    let bottom = null;
    let copy = null;
    let copyWhy = null;
    // Where the part stands, for the jumps to the top and the bottom.
    let at = { i: 0, count: 1 };
    let setHead = null;
    if (!readOnly) {
      if (known) {
        const own = cardTools(cardHost, m, { name, called });
        tools.append(...own.els);
        setHead = own.update;
      }
      // Icons with no words, so each has the shared tooltip (E72). To the top
      // and to the bottom are one move each, of as many places as it takes
      // (E291; BVJ, 2026-12-08).
      top = button(iconNode("to-top"), "desk-sheet__icon");
      top.setAttribute("aria-label", `Move ${name} to the top`);
      setTip(top, "Move to top");
      top.addEventListener("click", () => host.move(m.id, -at.i, top));
      bottom = button(iconNode("to-bottom"), "desk-sheet__icon");
      bottom.setAttribute("aria-label", `Move ${name} to the bottom`);
      setTip(bottom, "Move to bottom");
      bottom.addEventListener("click", () => host.move(m.id, at.count - 1 - at.i, bottom));
      up = button(iconNode("arrow-up"), "desk-sheet__icon");
      up.setAttribute("aria-label", `Move ${name} up`);
      setTip(up, "Move up");
      up.addEventListener("click", () => host.move(m.id, -1, up));
      down = button(iconNode("arrow-down"), "desk-sheet__icon");
      down.setAttribute("aria-label", `Move ${name} down`);
      setTip(down, "Move down");
      down.addEventListener("click", () => host.move(m.id, 1, down));
      const remove = button(iconNode("close"), "desk-sheet__icon");
      remove.setAttribute("aria-label", `Remove ${name}`);
      setTip(remove, "Remove");
      remove.addEventListener("click", () => host.remove(m.id, name));
      // Duplicate (E310; BVJ, 2026-12-08: repetition "for liturgical or
      // didactic effect"): the part copied right after it, on every part but
      // the key terms box and a newer version's. Unavailable on a full sheet,
      // never `disabled`, so it keeps focus and says why when pressed.
      if (copiesPart(m)) {
        copy = button(iconNode("duplicate"), "desk-sheet__icon");
        copy.dataset.duplicate = "";
        copy.setAttribute("aria-label", `Duplicate ${called}`);
        setTip(copy, "Duplicate");
        copyWhy = describe(copy, "");
        copy.removeAttribute("aria-describedby");
        copy.addEventListener("click", () => host.duplicate(m.id, called, copy));
      }
      // Move and Remove are one group, at the end of the heading's row, over
      // the part's other controls (E290; BVJ, 2026-12-08), so the arrows and
      // × never part across lines.
      const moves = make("span", "desk-sheet__card-moves");
      moves.append(top, up, down, bottom, ...(copy ? [copy] : []), remove);
      head.append(moves);
      if (copyWhy) head.append(copyWhy);
    }
    head.append(tools);
    // A leader-only part says so where the leader's paper prints its tag, and
    // the participant's copy leaves it out (`data-leader-only`). The words are
    // for the eye: the Leader only box in the controls line says it to a
    // screen reader. They are a box in a line of the part's own size, as the
    // paper's tag is, so the line is as tall as the paper's.
    const only = make("p", "desk-sheet__only", make("span", "desk-sheet__only-words", "Leader only"));
    only.setAttribute("aria-hidden", "true");
    const markLeader = (next) => {
      const on = next.leaderOnly === true && m.type !== "pageBreak";
      card.toggleAttribute("data-leader-only", on);
      only.hidden = !on;
    };
    markLeader(m);
    const showHead = setHead;
    setHead = (next) => {
      showHead?.(next);
      markLeader(next);
    };
    card.append(head, only);

    const inst = cardBody(cardHost, card, m);

    if (!readOnly) {
      // The whole header is the handle (BVJ, 2026-11-08), not the grip alone;
      // its buttons and the Leader only box keep their own job. A press that
      // doesn't become a drag ends with the card undraggable again, so a later
      // drag across the part's text never carries the card off (pointerup
      // doesn't fire once a drag starts; dragend covers that).
      head.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button, input, label, a")) return;
        card.draggable = true;
        document.addEventListener("pointerup", () => { card.draggable = false; }, { once: true });
      });
      card.addEventListener("dragend", () => { card.draggable = false; });
      // The gap under the card (BVJ, 2026-11-08): a zone over the space to the
      // next card, where a line with an "Add" pill appears under the pointer or
      // on focus, so a part can be added right there. The passage form it
      // opens sits in the card, before the zone, so the card holds it again
      // after a redraw.
      const form = host.insertForm();
      if (form?.after === m.id) card.append(form.el);
      const zone = make("div", "desk-sheet__after");
      const insert = button("Add", "desk-sheet__after-btn");
      insert.prepend(iconNode("new"));
      insert.setAttribute("aria-label", `Add after ${called}`);
      insert.setAttribute("aria-haspopup", "menu");
      insert.setAttribute("aria-expanded", "false");
      insert.title = "Add here";
      insert.tabIndex = gapStop === m.id ? 0 : -1;
      insert.setAttribute("aria-describedby", `deskSheetGapKeys-${idSuffix}`);
      insert.addEventListener("click", () => host.openInsertMenu(insert, m, called));
      insert.addEventListener("focus", () => {
        gapStop = m.id;
        syncGapStop();
      });
      insert.addEventListener("keydown", (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const pills = [...list.querySelectorAll(".desk-sheet__after-btn")];
        const i = pills.indexOf(insert);
        const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: pills.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        const next = pills[Math.max(0, Math.min(pills.length - 1, to))];
        gapStop = next?.closest(".desk-sheet__module")?.dataset.moduleId ?? gapStop;
        syncGapStop();
        next?.focus();
      });
      zone.append(insert);
      card.append(zone);
    }
    return {
      el: card,
      inst,
      name,
      json: "",
      head: headKey(m),
      fixed: fixedKey(m),
      setHead,
      setPosition(i, count) {
        at = { i, count };
        if (up) up.disabled = top.disabled = i === 0;
        if (down) down.disabled = bottom.disabled = i === count - 1;
        const why = copy ? duplicateWhy(count) : "";
        if (copy && why !== copyWhy.textContent) {
          setWords(copyWhy, why);
          if (why) {
            copy.setAttribute("aria-disabled", "true");
            copy.setAttribute("aria-describedby", copyWhy.id);
          } else {
            copy.removeAttribute("aria-disabled");
            copy.removeAttribute("aria-describedby");
          }
          setTip(copy, why ? unavailableSentences([{ label: "Duplicate", why }])[0] : "Duplicate");
        }
      },
    };
  }

  /**
   * Bring the cards in line with the sheet, keeping every card whose part
   * hasn't changed. `from` is where a change being drawn was made, for the
   * line on a part typed in meanwhile: "pane" for another Sheets pane in
   * this tab, else another tab.
   */
  function draw(from = "tab") {
    const sheet = host.sheet();
    if (!sheet || !list) return;
    const readOnly = host.readOnly();
    const seen = new Set();
    let headFocus = null;
    // The parts in the order drawn last, for focus in one this draw takes away.
    const was = [...list.querySelectorAll(":scope > .desk-sheet__module")].map((el) => el.dataset.moduleId);
    let lost = null;
    sheet.modules.forEach((m, i) => {
      seen.add(m.id);
      let card = cards.get(m.id);
      const now = json(m);
      if (card && card.json !== now) {
        // Planned minutes and Leader only are shown in place, so a card isn't
        // rebuilt for them, nor left showing older ones while focus is in it
        // (Audit 8, DI8-7, SH8-4). Its kind and passage are drawn only once.
        if (card.head !== headKey(m) && card.fixed === fixedKey(m)) {
          card.setHead?.(m);
          card.head = headKey(m);
        }
        if (card.inst?.update && card.head === headKey(m)) {
          // Passages and the key terms box redraw their own body in place, so
          // a blank or a footnote choice keeps the card, its open lists and
          // the reader's focus.
          card.inst.update(m);
          card.json = now;
        } else if (card.inst?.hasFocus?.()) {
          // The reader is in this card, so it keeps their words. Field by
          // field (SH8-2): one that moved and isn't being typed in takes the
          // stored text now, and one being typed in keeps the reader's words
          // under a line saying its saved text moved (S12, part 4).
          const fields = Object.entries(card.inst.fields ?? {});
          const { load, conflict } = movedUnderReader(
            fields.map(([name, ed]) => ({ name, shown: ed.shown(), busy: ed.hasFocus() })),
            m,
          );
          for (const f of load) card.inst.fields[f].setHtml(m[f] ?? "");
          // A line already up shows this newest version from now on.
          if (conflict.length || card.conflict) host.showConflict(card, m, from);
          card.json = now;
        } else {
          // Focus in the card's header (its minutes, Leader only, Move or
          // Remove) goes to the same control in the rebuilt card, so another
          // tab's change doesn't drop it to the page.
          headFocus = focusedHeadControl(card.el);
          card.inst?.destroy?.();
          card.el.remove();
          card = null;
        }
      }
      if (!card) {
        card = buildCard(m);
        card.json = now;
        cards.set(m.id, card);
      }
      card.setPosition(i, sheet.modules.length);
      // Counted among the cards alone: the page's spacers lie between them
      // (sheet-page-layout.js), and moving a card needlessly would take the
      // reader's focus out of it.
      const at = list.querySelectorAll(":scope > .desk-sheet__module")[i];
      if (at !== card.el) list.insertBefore(card.el, at ?? null);
      if (headFocus != null) {
        headControls(card.el)[headFocus]?.focus();
        headFocus = null;
      }
    });
    for (const [id, card] of cards) {
      if (seen.has(id)) continue;
      if (card.el.contains(document.activeElement)) lost = { id, at: focusedHeadControl(card.el) };
      if (chosen === id) chosen = null;
      if (host.insertForm()?.after === id) host.forgetForm();
      card.inst?.destroy?.();
      card.el.remove();
      cards.delete(id);
    }
    for (const card of cards.values()) card.inst?.sheetChanged?.();
    // A part's prompt under its lone heading (SH5-2, SH5-4): shown while the
    // part holds only the heading and no passage follows it, gone once the
    // leader types there. Only the editor shows it, so it never prints or
    // goes up on a room's screen (BA70); aria-description gives it to a
    // screen reader. An empty part's prompt is the editor's placeholder.
    sheet.modules.forEach((m, i) => {
      const box = cards.get(m.id)?.el.querySelector(".desk-rich-editor > .desk-rich");
      if (!box) return;
      const hint = readOnly ? "" : headingPrompt(m, sheet.modules[i + 1]);
      if (hint) {
        if (box.dataset.hint !== hint) {
          box.dataset.hint = hint;
          box.setAttribute("aria-description", hint);
        }
      } else if (box.hasAttribute("data-hint")) {
        delete box.dataset.hint;
        box.removeAttribute("aria-description");
      }
    });
    syncGapStop();
    if (!sheet.modules.length) {
      // Beside the list, not in it: a list holds only list items (DK-16).
      if (!list.parentNode?.querySelector(".desk-sheet__none")) {
        const none = make("p", "desk-sheet__none", "Nothing on this sheet yet. Add a passage or your own text below.");
        none.tabIndex = -1; // where focus goes when the last part is removed (XA8-10)
        list.before(none);
      }
    } else {
      list.parentNode?.querySelector(".desk-sheet__none")?.remove();
    }
    if (lost) keepFocusNear(lost, was, seen);
  }

  /**
   * Focus in a part this draw took away goes to the same control of the part
   * before it (after it, for the first), else its first button, else the
   * empty sheet's line, never to the page: Ctrl+Z after Duplicate takes away
   * the copy whose Duplicate has focus (E310), and another tab may remove the
   * part the reader is in. Remove moves focus on from there itself (XA8-10).
   */
  function keepFocusNear({ id, at }, was, seen) {
    if (list.contains(document.activeElement)) return;
    const i = was.indexOf(id);
    const near = [...was.slice(0, Math.max(i, 0)).reverse(), ...was.slice(i + 1)].find((x) => seen.has(x));
    const el = near ? cards.get(near)?.el : null;
    const to = el && ((at != null && headControls(el)[at]) || el.querySelector("button:not(:disabled)"));
    (to || list.parentNode?.querySelector(".desk-sheet__none"))?.focus?.();
  }

  /** A card's part as it now stands is drawn: a save that changed nothing it shows. */
  function settled(id, m) {
    const card = cards.get(id);
    if (!card || !m) return;
    // Its controls show the change already, but what the page draws of it,
    // a Leader only part's tag and its rule in the margin, is setHead's
    // (E297): marked drawn without it, a box ticked showed no tag until the
    // sheet was opened again. setHead takes no node out of the page and
    // leaves a minutes field being typed in alone (SH-39).
    if (card.head !== headKey(m) && card.fixed === fixedKey(m)) card.setHead?.(m);
    card.json = json(m);
    card.head = headKey(m);
  }

  /** Every card taken down, for another sheet or the list. */
  function clear() {
    for (const card of cards.values()) card.inst?.destroy?.();
    cards.clear();
    gapStop = null;
    chosen = null;
    heads?.disconnect();
    heads = null;
  }

  // ---- dragging into order ----

  const passageOrName = (id) => {
    const m = host.sheet()?.modules.find((x) => x.id === id);
    return m?.type === "passage" ? passageReference(m) : TYPE_NAMES[m?.type] ?? "";
  };

  function wireDrag(el) {
    let dragging = null;
    const marker = make("div", "desk-sheet__drop");
    marker.setAttribute("aria-hidden", "true");
    const indexAt = (y) => indexIn(el, y);
    el.addEventListener("dragstart", (e) => {
      const card = e.target.closest?.(".desk-sheet__module");
      if (!card || !card.draggable) return;
      dragging = card.dataset.moduleId;
      card.classList.add("is-dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", passageOrName(dragging));
    });
    el.addEventListener("dragover", (e) => {
      if (!dragging) return;
      e.preventDefault();
      const { before } = indexAt(e.clientY);
      if (before) el.insertBefore(marker, before);
      else el.append(marker);
    });
    const end = () => {
      marker.remove();
      el.querySelector(".is-dragging")?.classList.remove("is-dragging");
      dragging = null;
    };
    el.addEventListener("drop", (e) => {
      if (!dragging) return;
      e.preventDefault();
      const id = dragging;
      marker.remove();
      const { i } = indexAt(e.clientY);
      const from = host.sheet()?.modules.findIndex((x) => x.id === id) ?? -1;
      end();
      if (from < 0) return;
      host.moveTo(id, i > from ? i - 1 : i);
    });
    el.addEventListener("dragend", end);
  }

  // ---- parts offered by a tab beside (Phase 11e; ST-46) ----

  /**
   * A drag from a tab beside the sheet (a collection's rows;
   * sheets/sheet-offers.js) over `zone`, the page: the green line shows
   * where its parts land, between the parts, and a drop hands the offer to
   * the editor (`host.putOffer`, before the part under the line, or at the
   * end). Heard in the capture phase and stopped there, so the page's layout
   * never holds a part for it and a part's own editor never takes it for
   * words. A drag of anything else, or onto a page that can't be changed,
   * passes by.
   */
  function wireOffers(zone) {
    const marker = make("div", "desk-sheet__drop");
    marker.setAttribute("aria-hidden", "true");
    // Only an offer that can go on a sheet (one for a collection alone passes by).
    const takes = (e) => Boolean(list) && !host.readOnly() && typeof heldOffer(e.dataTransfer)?.parts === "function";
    const place = (y) => {
      const { before } = indexIn(list, y);
      if (before) {
        if (marker.nextSibling !== before) list.insertBefore(marker, before);
      } else if (list.lastElementChild !== marker) list.append(marker);
    };
    zone.addEventListener(
      "dragenter",
      (e) => {
        if (takes(e)) e.preventDefault();
      },
      true,
    );
    zone.addEventListener(
      "dragover",
      (e) => {
        if (!takes(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        place(e.clientY);
      },
      true,
    );
    zone.addEventListener("dragleave", (e) => {
      if (!marker.isConnected || (e.relatedTarget && zone.contains(e.relatedTarget))) return;
      marker.remove();
    });
    zone.addEventListener(
      "drop",
      (e) => {
        if (!takes(e)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        const offer = takeOffer(e.dataTransfer);
        const { before } = indexIn(list, e.clientY);
        marker.remove();
        if (offer) host.putOffer?.(offer, before?.dataset.moduleId ?? null);
      },
      true,
    );
  }

  return { makeList, draw, syncGapStop, settled, clear, choose, chosen: () => chosen, wireOffers, list: () => list };
}

/**
 * Where a drop at `y` (the window's pixels) lands among a list's parts: the
 * index among them and the part it goes before, or null for after the last.
 * The line between two parts is each part's middle.
 */
function indexIn(el, y) {
  const items = [...el.querySelectorAll(":scope > .desk-sheet__module")];
  for (let i = 0; i < items.length; i++) {
    const r = items[i].getBoundingClientRect();
    if (y < r.top + r.height / 2) return { i, before: items[i] };
  }
  return { i: items.length, before: null };
}
