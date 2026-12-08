// src/scripts/desk/sheets/part-cards.js
//
// What each part's card holds (Audit 6, LG6-2, taken out of
// `createSheetEditor` as my-sheets.js and add-forms.js were): the body of a
// passage, text, question, space, page break or key terms box, and the two
// controls in a card's header that change the part itself (planned minutes,
// Leader only). The card around them, its Move and Remove buttons, dragging
// and the gap under it stay the editor's (`buildCard`), handed in as `host`:
//
// - `readOnly()` and `sheet()`, read when a card is built or acts, since the
//   editor moves between sheets;
// - `change(op, options)`, `opCtx()` and `say(text)`, as the editor has them;
// - `idSuffix`, which keeps the editors' ids apart;
// - `showPassage`, the host's way to a LIT pane, or null (no "Show in the LIT pane").

import { sheetHtmlForShow } from "../../../lib/desk-sheet-copy.mjs";
import { SHEET_LIMITS } from "../../../lib/desk-sheet-format.mjs";
import { moveModule, updateModule } from "../../../lib/desk-sheets.mjs";
import { keyTermsPlacement } from "../../../lib/desk-sheet-templates.mjs";
import { passageReference } from "../../../lib/desk-sheet-passages.mjs";
import { createKeyTermsBody, createPassageBody } from "./sheet-lit.js";
import { createSheetText } from "./sheet-text.js";
import { roomAround } from "../../window-room.js";
import { buttons, describe, make } from "../dom.js";

const button = buttons("desk-sheet__btn");

/** A float's own gap from its button (`--space-1`), and what it keeps from the edges of what shows. */
const GAP = 4;
const EDGE = 8;

/** A module's prompt field (`prompt` or `answerPrompt`), when it is usable text. */
export const promptOf = (m, field) => (typeof m?.[field] === "string" ? m[field].trim() : "");

/**
 * A card's header controls for the part itself: its planned minutes (Audit 5,
 * D #2) and Leader only. None for a page break, which is on both copies:
 * a break on the leader's printout alone is meaningful but puzzling in a
 * box, so it isn't offered (SH5-17). `name` is the card's kind, `called`
 * what the gap names the part (a text part's heading, else its kind).
 * Returns the controls (`els`) and `update(m)`, which shows a newer copy of
 * the part in them without rebuilding the card (Audit 8, DI8-7): another
 * tab's change to the minutes or Leader only while focus is in the card. A
 * minutes field being typed in keeps what is typed.
 */
export function cardTools(host, m, { name, called }) {
  if (m.type === "pageBreak") return { els: [], update() {} };
  const { change, opCtx, say } = host;
  // The part as the sheet holds it now, not as it was when the card was built
  // (SH8-4): the card isn't rebuilt for its own changes.
  const now = () => host.sheet()?.modules.find((x) => x.id === m.id) ?? m;
  // Planned minutes: the leader's own, counted down in the presenter view
  // and totaled on the leader's copy. Saved on change, not on every
  // keystroke, so a half-typed number isn't kept.
  const mins = make("label", "desk-sheet__minutes");
  const field = make("input");
  field.type = "number";
  field.min = "1";
  field.max = String(SHEET_LIMITS.minutes);
  field.step = "1";
  field.inputMode = "numeric";
  field.placeholder = "–";
  field.value = m.minutes ?? "";
  field.setAttribute("aria-label", `Minutes planned for ${called}`);
  field.addEventListener("change", () => {
    const n = field.value.trim() === "" ? undefined : Math.round(Number(field.value));
    const ok = n === undefined || (Number.isFinite(n) && n >= 1 && n <= SHEET_LIMITS.minutes);
    if (!ok) {
      field.value = now().minutes ?? "";
      say(`Minutes are a whole number from 1 to ${SHEET_LIMITS.minutes}.`);
      return;
    }
    change((s) => updateModule(s, m.id, { minutes: n }, opCtx()), {
      source: m.id,
      announce: n ? `${called}: ${n} ${n === 1 ? "minute" : "minutes"} planned.` : `${called}: no time planned.`,
    });
  });
  // update() leaves the field alone while it has focus, so a field left
  // without an edit shows what is stored, which another tab may have changed.
  let edited = false;
  field.addEventListener("input", () => { edited = true; });
  field.addEventListener("blur", () => {
    if (!edited) field.value = now().minutes ?? "";
    edited = false;
  });
  mins.append(field, make("span", null, "min"));
  mins.title = "Minutes you plan for this part: counted down in the presenter view and totaled on the leader’s copy";
  const leader = make("label", "desk-sheet__leader");
  const box = make("input");
  box.type = "checkbox";
  box.checked = m.leaderOnly === true;
  box.addEventListener("change", () => {
    change((s) => updateModule(s, m.id, { leaderOnly: box.checked || undefined }, opCtx()), {
      source: m.id,
      announce: box.checked ? `${name}: on the leader’s copy only.` : `${name}: on both copies.`,
    });
  });
  leader.append(box, make("span", null, "Leader only"));
  leader.title = "Print and present this on the leader’s copy only";
  return {
    els: [leader, mins, describe(box, "Prints and presents this on the leader’s copy only.")],
    update(next) {
      if (document.activeElement !== field) field.value = next.minutes ?? "";
      box.checked = next.leaderOnly === true;
    },
  };
}

/**
 * Puts a part's body in its card, after the header, and returns the card's
 * instance (focus, hasFocus, flush, destroy, sheetChanged, and `fields` for a
 * text or question part, which the two-tab line reads), or null.
 */
export function cardBody(host, card, m) {
  if (m.type === "passage") return passageCard(host, card, m);
  if (m.type === "text") return textCard(host, card, m);
  if (m.type === "question") return questionCard(host, card, m);
  if (m.type === "space") return spaceCard(host, card, m);
  if (m.type === "keyTerms") return keyTermsCard(host, card, m);
  if (m.type === "pageBreak") card.append(make("div", "desk-sheet__break", "A new page starts here when printed."));
  else card.append(make("p", "desk-sheet__status", "This part was made by a newer version of the LIT. It is kept as it is; reload the page to see it."));
  return null;
}

/** The change to one part's fields, with an announcement or none. */
const updater = (host, m) => (fields, announce) => host.change((s) => updateModule(s, m.id, fields, host.opCtx()), { announce });

function passageCard(host, card, m) {
  // Its reference on the page, as the paper's heading over the words; the
  // controls line names the part to a screen reader, so this is for the eye.
  const ref = make("p", "desk-sheet__passage-ref", passageReference(m));
  ref.setAttribute("aria-hidden", "true");
  const body = make("div");
  card.append(ref, body);
  const tools = card.querySelector(".desk-sheet__module-tools");
  if (host.showPassage) {
    const go = button("Show in the LIT pane", "desk-sheet__btn desk-sheet__btn--quiet desk-sheet__show");
    go.addEventListener("click", () => host.showPassage({ bookKey: m.bookKey, chapter: m.chapter, verse: m.verse }));
    tools.prepend(go);
  }
  // Its Blanks and Footnotes are floats from the controls line, and Blank and
  // Unblank sit in the line itself, so the page holds only what prints.
  const id = (what) => `deskSheet${what}-${host.idSuffix}-${m.id}`;
  const blanks = floatTool("Blanks", id("Blanks"), "The words left blank in this passage, and their hints");
  const notes = floatTool("Footnotes", id("Notes"), "Which of this passage’s footnotes print");
  const pair = [blanks, notes];
  for (const f of pair) f.onOpen = () => pair.forEach((g) => g !== f && g.close(false));
  const actions = make("span", "desk-sheet__blank-tools");
  const passageTools = make("span", "desk-sheet__passage-tools");
  passageTools.append(actions, blanks.el, notes.el);
  passageTools.hidden = true;
  tools.prepend(passageTools);
  const place = (boxes) => {
    passageTools.hidden = !boxes;
    if (!boxes) {
      pair.forEach((f) => f.close(false));
      return;
    }
    // Moved only when they aren't there yet: moving a box that holds focus
    // would drop it to the page.
    if (boxes.blanks.parentNode !== blanks.float) blanks.float.append(boxes.blanks);
    if (boxes.notes.parentNode !== notes.float) notes.float.append(boxes.notes);
    if (boxes.actions && boxes.actions.parentNode !== actions) actions.append(boxes.actions);
    actions.hidden = !boxes.actions;
  };
  const inst = createPassageBody({
    m,
    readOnly: host.readOnly(),
    getSheet: host.sheet,
    update: updater(host, m),
    fill: (fields) => host.change((s) => updateModule(s, m.id, fields, host.opCtx()), { quiet: true }),
    say: host.say,
    place,
  });
  body.replaceWith(inst.el);
  return {
    ...inst,
    // A float left open is closed with its card, so its listener goes too.
    destroy: () => {
      pair.forEach((f) => f.close(false));
      inst.destroy?.();
    },
  };
}

/**
 * A control in a chosen part's controls line that opens a float under it (a
 * passage's Blanks and Footnotes; Featherboa's page): the kit's plain button,
 * a disclosure (`aria-expanded`, `aria-controls`), and the float, which
 * closes on Escape (focus back to the button), on a press outside it, and
 * when focus leaves the part. `onOpen` hears it open. It opens on the screen
 * (BVJ, 2026-12-02): under its button, or over it where there is more room in
 * what shows of the sheet, as tall as that, and inside it from side to side.
 */
function floatTool(label, id, description) {
  const el = make("span", "desk-sheet__float-host");
  const toggle = button(label, "desk-sheet__btn desk-sheet__btn--quiet desk-sheet__float-btn");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", id);
  toggle.title = description;
  const float = make("div", "desk-sheet__float");
  float.id = id;
  float.hidden = true;
  float.setAttribute("role", "group");
  float.setAttribute("aria-label", label);
  el.append(toggle, float);
  const tool = { el, float, onOpen: null, open: () => set(true), close: (refocus) => set(false, refocus) };
  const outside = (e) => {
    if (!el.contains(e.target)) set(false);
  };
  // The controls line is at the screen's own size whatever the page's
  // (desk-sheet-page.css), so the screen's px are the float's.
  function fit() {
    const seen = roomAround(el);
    const at = toggle.getBoundingClientRect();
    const wide = Math.max(0, seen.right - seen.left - 2 * EDGE);
    float.classList.remove("desk-sheet__float--up");
    float.style.left = "";
    float.style.removeProperty("--float-room");
    float.style.setProperty("--float-wide", `${wide}px`);
    const below = seen.bottom - at.bottom - GAP - EDGE;
    const above = at.top - seen.top - GAP - EDGE;
    const up = float.offsetHeight > below && above > below;
    float.classList.toggle("desk-sheet__float--up", up);
    float.style.setProperty("--float-room", `${Math.max(0, Math.floor(up ? above : below))}px`);
    const left = Math.max(seen.left + EDGE, Math.min(at.left, seen.right - EDGE - float.offsetWidth));
    if (left !== at.left) float.style.left = `${Math.round(left - at.left)}px`;
  }
  function set(open, refocus = false) {
    if (open === !float.hidden) return;
    float.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      tool.onOpen?.();
      fit();
      document.addEventListener("pointerdown", outside, true);
    } else {
      document.removeEventListener("pointerdown", outside, true);
      if (refocus) toggle.focus();
    }
  }
  toggle.addEventListener("click", () => set(float.hidden));
  el.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || float.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    set(false, true);
  });
  // Focus leaving the part closes it; a redraw that drops focus for a moment
  // (to the page) doesn't, since the passage puts it back.
  el.addEventListener("focusout", () => {
    setTimeout(() => {
      const at = document.activeElement;
      if (float.hidden || !at || at === document.body) return;
      const part = el.closest(".desk-sheet__module");
      if (part ? !part.contains(at) : !el.contains(at)) set(false);
    });
  });
  return tool;
}

function keyTermsCard(host, card, m) {
  // The page draws the box as it prints (Q345), and which terms it lists is a
  // float from the controls line, as a passage's footnotes are.
  const tools = card.querySelector(".desk-sheet__module-tools");
  const terms = floatTool("Terms", `deskSheetTerms-${host.idSuffix}-${m.id}`, "Which key terms the box lists");
  const inst = createKeyTermsBody({
    m,
    readOnly: host.readOnly(),
    getSheet: host.sheet,
    update: updater(host, m),
    // Moved only when it isn't there yet: moving a box that holds focus would drop it to the page.
    place: ({ choices }) => {
      if (choices.parentNode !== terms.float) terms.float.append(choices);
    },
  });
  // Before or after the reading, decided sheet by sheet in one click (BVJ,
  // 2026-11-08): the group meets the words first, or the passage speaks
  // first. Redrawn on every change, since a move doesn't rebuild the card. In
  // the controls line, beside Terms.
  const place = make("span", "desk-sheet__terms-move");
  const placeButtons = () => {
    const where = host.readOnly() ? null : keyTermsPlacement(host.sheet());
    const keep = place.contains(document.activeElement) ? document.activeElement.dataset.side : null;
    place.replaceChildren();
    place.hidden = !where;
    if (!where) return;
    for (const side of ["before", "after"]) {
      if (where.side === side) continue;
      const b = button(side === "before" ? "Move before the reading" : "Move after the reading", "desk-sheet__btn desk-sheet__btn--quiet");
      b.dataset.side = side;
      b.addEventListener("click", () => {
        const to = keyTermsPlacement(host.sheet())?.[side];
        if (to === undefined) return;
        host.change((s) => moveModule(s, m.id, to, host.opCtx()), {
          announce: side === "before" ? "Key terms moved before the reading." : "Key terms moved after the reading.",
          after: () => place.querySelector("button")?.focus(),
        });
      });
      place.append(b);
    }
    if (keep) (place.querySelector(`[data-side="${keep}"]`) ?? place.querySelector("button"))?.focus();
  };
  placeButtons();
  tools.prepend(terms.el, place);
  card.append(inst.el);
  return {
    ...inst,
    sheetChanged: () => {
      placeButtons();
      inst.sheetChanged?.();
    },
    // A float left open is closed with its card, so its listener goes too.
    destroy: () => {
      terms.close(false);
      inst.destroy?.();
    },
  };
}

/**
 * One of a part's typed fields. Besides the editor's own methods it keeps
 * `shown()`, the text it last loaded or saved, which the two-tab rules compare
 * with the stored text field by field (Audit 8, SH8-2): a field that moved
 * in another tab while the reader types in the field beside it is loaded at
 * once, never saved back over. Typing not yet saved can only be there while
 * the editor has focus, since leaving it saves at once (sheet-text.js).
 */
function textField(host, m, field, label, placeholder) {
  let shown = m[field] ?? "";
  const ed = createSheetText({
    html: shown,
    label,
    placeholder,
    idPrefix: `deskSheet-${host.idSuffix}-${m.id}-${field}`,
    onChange: (html) => {
      shown = html;
      host.change((s) => updateModule(s, m.id, { [field]: html }, host.opCtx()), { source: m.id });
    },
  });
  const { setHtml, take } = ed;
  return Object.assign(ed, {
    setHtml(next) {
      setHtml(next);
      shown = next ?? "";
    },
    // Keep mine saves what it takes (sheet-editor.js's showConflict).
    take() {
      shown = take();
      return shown;
    },
    shown: () => shown,
  });
}

/** Several editors and fields as one card's instance. */
function group(...insts) {
  return {
    focus: () => insts[0]?.focus?.(),
    hasFocus: () => insts.some((i) => i.hasFocus?.()),
    flush: () => insts.forEach((i) => i.flush?.()),
    destroy: () => insts.forEach((i) => i.destroy?.()),
  };
}

function textCard(host, card, m) {
  if (host.readOnly()) return readOnlyRich(card, m.html);
  const ed = textField(host, m, "html", "Text", promptOf(m, "prompt") || "A heading, instructions, a prayer, or anything else to print.");
  // The prompt under a heading goes with the first word typed after it,
  // not only once that typing is saved and draw() runs (SH5-4).
  const box = ed.el.querySelector(".desk-rich");
  box?.addEventListener("input", () => {
    if (!box.hasAttribute("data-hint")) return;
    const heading = box.querySelector("h1, h2, h3, h4, h5, h6");
    if (box.textContent.trim() === (heading?.textContent.trim() ?? "")) return;
    delete box.dataset.hint;
    box.removeAttribute("aria-description");
  });
  card.append(ed.el);
  // The fields typed into, for the line when another tab changes them (S12, part 4).
  return Object.assign(ed, { fields: { html: ed } });
}

function readOnlyRich(card, html) {
  const box = make("div", "desk-rich");
  // A read-only sheet is one in a newer format, which validateSheet never
  // checked, so its html is drawn only through the sanitizer (BA66).
  box.innerHTML = sheetHtmlForShow(html);
  card.append(box);
  return null;
}

function linesField(host, m, { min, max, label, onLines = null }) {
  const wrap = make("label", "desk-sheet__lines");
  const input = make("input");
  input.type = "number";
  input.min = String(min);
  input.max = String(max);
  input.value = String(m.lines ?? min);
  input.disabled = host.readOnly();
  input.addEventListener("change", () => {
    const n = Math.round(Number(input.value));
    if (!Number.isFinite(n)) return;
    const lines = Math.min(max, Math.max(min, n));
    input.value = String(lines);
    onLines?.(lines);
    host.change((s) => updateModule(s, m.id, { lines }, host.opCtx()), { source: m.id });
  });
  wrap.append(make("span", null, label), input);
  return { el: wrap, hasFocus: () => document.activeElement === input };
}

function questionCard(host, card, m) {
  if (host.readOnly()) {
    readOnlyRich(card, m.html);
    return null;
  }
  const q = textField(host, m, "html", "Question", promptOf(m, "prompt") || "A question for the group, such as “What surprised you here?”");
  const a = textField(host, m, "answer", "Answer, on the leader’s copy only", promptOf(m, "answerPrompt") || "Optional. An answer or notes for you as leader. It prints only on the leader’s copy.");
  // The ruled lines the paper prints under the question, drawn under the
  // field and following it, as a space's are, so the card shows they are
  // there (E104; up to six drawn, none at 0).
  const ruled = make("div", "desk-sheet__ruled");
  ruled.setAttribute("aria-hidden", "true");
  const preview = (n) => {
    ruled.hidden = !n;
    ruled.style.setProperty("--lines", String(Math.min(n ?? 0, 6)));
  };
  const lines = linesField(host, m, { min: 0, max: SHEET_LIMITS.questionLines, label: "Lines to write on", onLines: preview });
  preview(m.lines);
  // The two editors look alike, and the answer's ghost text goes once it has
  // words, so it keeps a visible label (BVJ, 2026-11-06). The editor's own
  // accessible name already says this, so the label is hidden from it.
  const answerLabel = make("p", "desk-sheet__field-label", "Answer (leader’s copy only)");
  answerLabel.setAttribute("aria-hidden", "true");
  // On the page the answer is set as the leader's paper sets it, and the
  // participant's copy leaves it out.
  a.el.classList.add("desk-sheet__answer");
  // How many lines print is set from the part's controls line; the page
  // shows only the lines themselves.
  toolsOf(card).prepend(lines.el);
  card.append(q.el, answerLabel, a.el, ruled);
  return Object.assign(group(q, a, lines), { fields: { html: q, answer: a } });
}

function spaceCard(host, card, m) {
  const ruled = make("div", "desk-sheet__ruled");
  // The preview follows the field, since the card that changed it isn't rebuilt (SH8-4).
  const preview = (n) => ruled.style.setProperty("--lines", String(Math.min(n ?? 4, 6)));
  const lines = linesField(host, m, { min: 1, max: SHEET_LIMITS.spaceLines, label: "Lines to write on", onLines: preview });
  preview(m.lines);
  ruled.setAttribute("aria-hidden", "true");
  toolsOf(card).prepend(lines.el);
  card.append(ruled);
  return lines;
}

/** A card's controls line (sheet-cards.js's head), where a part's own settings go. */
const toolsOf = (card) => card.querySelector(".desk-sheet__module-tools") ?? card;
