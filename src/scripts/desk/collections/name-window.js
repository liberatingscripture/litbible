// src/scripts/desk/collections/name-window.js
//
// The window that asks for a collection's name (D13, decision 25: every look
// is one the site already has). It is E154's pick window drawn without its
// list: a float-window.js window of the same classes (`desk-pick`), a lead
// line, a labeled field, and the note editor's Cancel and primary button
// (`desk-editor__actions`). "New collection…" (new-collection.js), the
// collection page's "Rename…" and Add to sheet's "New sheet…"
// (../sheets/sheet-add.js, E172) are this window with different fields.
//
// It sits where the control it came from was (`near`), takes the pick
// window's one slot (so opening either replaces the other), is closed by its
// ×, Escape or Cancel, never by a click elsewhere, and gives focus back to
// `back` when it closes, after a save too (as the pick window does after a
// pick), unless the save put focus somewhere of its own. Enter in the name
// field saves.
//
// Its form is `nameForm`, which the collections list also opens in place,
// under its "New collection" (E190; BVJ, 2026-11-19), so a field, the "Type a
// name first." line and the two buttons are one thing in both. The page of
// labels opens it under "New label…" the same way (E338): `formUnderButton`.

import { createFloatWindow } from "../../float-window.js";
import { claimPickSlot, placePick } from "../pick-window.js";
import { make } from "../dom.js";

let seq = 0;

/**
 * The name window's form, without the window: a lead line, a labeled field
 * for each of `fields` (the first required), a line for what went wrong, and
 * Cancel and the primary `submit` button (`desk-editor__actions`). `onSubmit`
 * is the window's (a sentence keeps the form open and shows it, nothing ends
 * it with `onDone`); Cancel calls `onCancel`. `id` prefixes the fields' ids.
 *
 * @param {{ id: string, lead?: string, submit: string,
 *   fields: { key: string, label: string, value?: string, multiline?: boolean, maxLength?: number }[],
 *   onSubmit: (values: Record<string, string>) => (string | null | void | Promise<string | null | void>),
 *   onCancel: () => void, onDone: () => void }} options
 * @returns {{ form: HTMLFormElement, lead: HTMLElement | null, inputs: Map<string, HTMLInputElement | HTMLTextAreaElement>,
 *   problem: HTMLElement, cancel: HTMLButtonElement, save: HTMLButtonElement }}
 */
export function nameForm({ id, lead = "", submit, fields, onSubmit, onCancel, onDone }) {
  const form = make("form");
  form.noValidate = true;
  let leadLine = null;
  if (lead) {
    leadLine = make("p", "desk-pick__lead", lead);
    leadLine.id = `${id}-lead`;
    form.append(leadLine);
  }
  const inputs = new Map();
  fields.forEach((f, i) => {
    const label = make("label", "desk-pick__label", f.label);
    label.htmlFor = `${id}-${f.key}`;
    const input = document.createElement(f.multiline ? "textarea" : "input");
    if (!f.multiline) input.type = "text";
    else input.rows = 3;
    input.id = `${id}-${f.key}`;
    input.className = "desk-pick__filter";
    input.autocomplete = "off";
    input.value = f.value ?? "";
    if (f.maxLength) input.maxLength = f.maxLength;
    if (i > 0) label.style.marginTop = "10px";
    inputs.set(f.key, input);
    form.append(label, input);
  });
  const problem = make("p", "desk-sheet__problem");
  problem.setAttribute("role", "alert");
  const actions = make("div", "desk-editor__actions");
  const cancel = make("button", "kit-btn kit-btn--tinted", "Cancel");
  cancel.type = "button";
  const save = make("button", "desk-editor__save", submit);
  save.type = "submit";
  actions.append(cancel, save);
  form.append(problem, actions);

  cancel.addEventListener("click", () => onCancel());
  let busy = false;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    const values = Object.fromEntries([...inputs].map(([k, input]) => [k, input.value]));
    const [first] = fields;
    if (!values[first.key].trim()) {
      problem.textContent = `Type ${/^[aeiou]/i.test(first.label) ? "an" : "a"} ${first.label.toLowerCase()} first.`;
      inputs.get(first.key).focus();
      return;
    }
    problem.textContent = "";
    busy = true;
    save.disabled = true;
    let said = null;
    try {
      said = await onSubmit(values);
    } finally {
      busy = false;
      save.disabled = false;
    }
    if (said) problem.textContent = said;
    else onDone();
  });
  return { form, lead: leadLine, inputs, problem, cancel, save };
}

/**
 * A list's form, opened in place under `opener`: "New collection…" (E190) and
 * "New label…" (E338). Hidden until asked for. The opener says what pressing
 * it does now, as New sheet's does (E121): its own name and the primary look
 * while the form is shut, "Cancel," tinted, while it is open, so the form's
 * own button is the view's one primary button then (E126). Cancel, the opener
 * and Escape close it, giving focus back to the opener.
 *
 * The list of collections is drawn again at every change to the notebook, so
 * what the form holds lives in `state` ({ open, and each field's words by its
 * key }), the host's, and a form drawn again opens as the last one was left.
 * `keys(name)` gives a control's focus key ("new-name", "new-description",
 * "new-create", "new-cancel"), so the host can keep focus in a field across a
 * redraw.
 *
 * @param {{ id: string, opener: HTMLButtonElement, name: string, submit: string,
 *   fields: { key: string, label: string, multiline?: boolean, maxLength?: number }[],
 *   state: Record<string, string | boolean>, keys?: (name: string) => string,
 *   onSubmit: (values: Record<string, string>, putAway: () => void) => (string | null | void | Promise<string | null | void>) }} options
 *   `name` is the form's own; `onSubmit` returns a sentence to show under the
 *   fields, or calls `putAway` once it has written.
 * @returns {HTMLElement & { toggle: () => void, show: (focus?: boolean) => void, shut: () => void }}
 */
export function formUnderButton({ id, opener, name, submit, fields, state, keys = (k) => k, onSubmit }) {
  const shutName = opener.textContent;
  const showState = (open) => {
    opener.textContent = open ? "Cancel" : shutName;
    opener.classList.toggle("desk-sheet__btn--primary", !open);
    opener.classList.toggle("desk-sheet__btn--tinted", open);
    opener.setAttribute("aria-expanded", String(open));
  };
  const box = make("div", "desk-sheet__passage-form collection-page__new");
  box.id = id;
  // Its words go with it, on Cancel as a cancelled window's do, and once
  // written, so the next one starts empty.
  const putAway = () => {
    state.open = false;
    for (const f of fields) state[f.key] = "";
    for (const input of inputs.values()) input.value = "";
    problem.textContent = "";
    box.hidden = true;
    showState(false);
  };
  const close = () => {
    putAway();
    opener.focus();
  };
  const { form, inputs, problem, cancel, save } = nameForm({
    id,
    submit,
    fields: fields.map((f) => ({ ...f, value: state[f.key] ?? "" })),
    onSubmit: (values) => onSubmit(values, putAway),
    onCancel: close,
    onDone: () => {},
  });
  form.setAttribute("aria-label", name);
  for (const [key, input] of inputs) {
    input.dataset.focusKey = keys(`new-${key}`);
    input.addEventListener("input", () => (state[key] = input.value));
  }
  cancel.dataset.focusKey = keys("new-cancel");
  save.dataset.focusKey = keys("new-create");
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    close();
  });
  box.append(form);
  opener.setAttribute("aria-controls", id);

  /** Open it (it may be open already), focus in its first field unless `focus` is false. */
  box.show = (focus = true) => {
    state.open = true;
    box.hidden = false;
    showState(true);
    if (focus) inputs.get(fields[0].key).focus();
  };
  box.toggle = () => (box.hidden ? box.show() : close());
  // Put away with no word lost, where focus is elsewhere: rows chosen in the
  // list take its opener's place (NB-11). Not Cancel: what was typed waits in
  // `state` for the next press of the opener.
  box.shut = () => {
    if (box.hidden) return;
    state.open = false;
    box.hidden = true;
    showState(false);
  };
  box.hidden = !state.open;
  showState(state.open);
  return box;
}

/**
 * @param {{ heading: string, title: string, lead?: string, submit: string,
 *   fields: { key: string, label: string, value?: string, multiline?: boolean, maxLength?: number }[],
 *   onSubmit: (values: Record<string, string>) => (string | null | void | Promise<string | null | void>),
 *   near?: { left: number, top: number } | null,
 *   back?: HTMLElement | (() => HTMLElement | null) | null }} options
 *   `heading` is the small label in the header ("Add to collection"), `title`
 *   the window's name. `onSubmit` gets each field's text; it returns a
 *   sentence to show under the fields (the window stays open) or nothing (the
 *   window closes). The first field is required: an empty one is told so
 *   before `onSubmit` is called.
 * @returns {{ el: HTMLElement, close: (reason?: string) => void, isOpen: () => boolean }}
 */
export function openNameWindow({ heading, title, lead = "", submit, fields, onSubmit, near = null, back = null }) {
  const id = `deskNameWindow${++seq}`;
  let release = () => {};
  const win = createFloatWindow({
    heading,
    title,
    className: "desk-pick",
    attrs: { "data-desk-dock": "" },
    place: (el) => placePick(el, near),
    onClose: (reason) => {
      release();
      window.removeEventListener("pagehide", onPageHide);
      if (reason === "close" || reason === "saved") giveBack();
    },
  });
  const onPageHide = () => win.close("page");

  /** Focus back where the reader came from, unless they have put it somewhere else since. */
  function giveBack() {
    const to = typeof back === "function" ? back() : back;
    const at = document.activeElement;
    const lost = !at || at === document.body || !at.isConnected || win.el.contains(at);
    if (lost && to?.isConnected) to.focus({ preventScroll: true });
  }

  const { form, lead: leadLine, inputs } = nameForm({
    id,
    lead,
    submit,
    fields,
    onSubmit,
    onCancel: () => win.close("close"),
    onDone: () => win.close("saved"),
  });
  if (leadLine) win.el.setAttribute("aria-describedby", leadLine.id);
  win.body.append(form);

  const handle = { el: win.el, close: (reason = "close") => win.close(reason), isOpen: () => win.isOpen() };
  release = claimPickSlot(handle);
  window.addEventListener("pagehide", onPageHide);
  win.show({ focus: false });
  const first = inputs.get(fields[0].key);
  first.focus({ preventScroll: true });
  first.select?.();
  return handle;
}
