// src/scripts/desk/settings-page.js
//
// Study's part of All settings (/settings; SITE-FEATHERBOA.md, "All
// settings"), drawn into [data-settings-page] under the keyboard shortcuts
// every reader gets (src/scripts/settings-page.js). Loaded by desk-gate.js
// only where Study is on, so a reader without it downloads none of this.
// Top to bottom:
//   - Study: the settings of Study's that are kept between visits and were set
//     only where they're used (BVJ, 2026-12-10; queue Q491): the dictionary
//     the Greek tab opens a word in (greek-data.js's `getLexicon`, the tab's
//     own Dictionary row), whether a Greek search lists what matches in the
//     Notebook (desk-greek-notes.mjs, the search's "Notebook results"), and
//     the paper sheets are laid out and printed on (desk-sheet-paper.mjs, a
//     sheet's More, Paper). Each writes the key its own control writes, so
//     the two always agree, and each follows the other tabs (`storage`).
//   - Account: a link to the account pages, which this doesn't replace, only
//     where accounts are open in this browser (DI-21, AC-22).
// Backup and Delete in bulk left the page with Q491: backup is the
// sidebar's "Back up…", and each bulk delete is its own place's Choose all,
// then Delete… (the Trash's "Empty trash…"). The finer switches for marks
// (Q464) and the Notebook's start (2026-11-29) went before them. Nothing
// here opens the notebook.

import { initNoteSettings } from "./note-settings.js";
import { chosenMark, el } from "./dom.js";
import { getLexicon, setLexicon } from "./greek-data.js";
import { GREEK_NOTES_KEY, greekNotesOn, greekNotesStored } from "../../lib/desk-greek-notes.mjs";
import { PAPER_KEY, PAPERS, defaultPaper, paperName } from "../../lib/desk-sheet-paper.mjs";

/** The key greek-data.js keeps the Greek tab's dictionary under. */
const LEXICON_KEY = "lit-desk-lexicon";

/** A section of the page, `#id`, named by its heading. */
function section(id, title) {
  const box = el("section", "settings-page__section");
  box.id = id;
  box.dataset.settingsSection = id;
  const h2 = el("h2", "settings-page__h2", title);
  h2.id = `settings-${id}-title`;
  box.setAttribute("aria-labelledby", h2.id);
  box.append(h2);
  return box;
}

/* ── Storage, as each setting's own control reads and writes it ─────── */

function stored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage refused: the setting stays as it was, and the control reads that back */
  }
}

/** The reader's paper: the one chosen, else the guess from their languages (sheet-editor.js's `readPaper`). */
const readPaper = () => paperName(stored(PAPER_KEY)) ?? defaultPaper(navigator.languages ?? [navigator.language]);

/** The settings, in the order they are drawn. */
const STUDY_SETTINGS = [
  {
    id: "lexicon",
    kind: "choices",
    label: "Dictionary in the Greek tab",
    hint: "Which lexicon a Greek word opens in. The Greek tab’s Dictionary changes it too.",
    choices: [
      ["ubs", "UBS dictionary"],
      ["step", "STEPBible"],
    ],
    keys: [LEXICON_KEY],
    get: getLexicon,
    set: setLexicon,
  },
  {
    id: "greek-notes",
    kind: "switch",
    label: "Notebook results in Greek searches",
    hint: "A Greek search lists what matches in your Notebook along with the Greek. “Notebook results,” beside a Greek search, changes it too.",
    keys: [GREEK_NOTES_KEY],
    get: () => greekNotesOn(stored),
    set: (on) => store(GREEK_NOTES_KEY, greekNotesStored(on)),
  },
  {
    id: "paper",
    kind: "choices",
    label: "Paper for sheets",
    hint: "The paper your sheets are laid out on and print on. A sheet’s More changes it too.",
    choices: Object.entries(PAPERS).map(([key, paper]) => [key, paper.name]),
    keys: [PAPER_KEY],
    get: readPaper,
    set: (key) => store(PAPER_KEY, paperName(key)),
  },
];

/**
 * A row of choices (the kit's outlined row, as the Display tray and the
 * Greek tab draw theirs): `role="radio"` buttons in a `role="radiogroup"`,
 * one Tab stop, the arrows, Home, and End moving and choosing. Returns the
 * setting's box and `sync()`, which shows what is stored.
 */
function choiceRow(spec) {
  const box = el("div", "settings-page__setting");
  box.dataset.settingsSetting = spec.id;
  const name = el("p", "settings-page__label", spec.label);
  name.id = `settings-${spec.id}-label`;
  const hint = el("p", "settings-page__hint settings-page__hint--under", spec.hint);
  hint.id = `settings-${spec.id}-hint`;
  const row = el("div", "kit-choices kit-segments settings-page__choices");
  row.setAttribute("role", "radiogroup");
  row.setAttribute("aria-labelledby", name.id);
  row.setAttribute("aria-describedby", hint.id);
  row.dataset.settingsChoices = spec.id;
  const radios = spec.choices.map(([value, words]) => {
    const radio = el("button", "kit-tab", words);
    radio.type = "button";
    radio.prepend(chosenMark());
    radio.setAttribute("role", "radio");
    radio.dataset.value = value;
    radio.addEventListener("click", () => pick(value));
    return radio;
  });
  row.append(...radios);

  function sync() {
    const now = spec.get();
    for (const radio of radios) {
      const on = radio.dataset.value === now;
      radio.setAttribute("aria-checked", String(on));
      radio.tabIndex = on ? 0 : -1;
    }
  }
  function pick(value) {
    if (value !== spec.get()) spec.set(value);
    sync();
  }
  row.addEventListener("keydown", (e) => {
    const at = radios.indexOf(document.activeElement);
    if (at < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const to = step ? at + step : { Home: 0, End: radios.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = radios[(to + radios.length) % radios.length];
    pick(next.dataset.value);
    next.focus();
  });
  box.append(name, row, hint);
  return { box, sync };
}

/** A switch (the kit's, as the keyboard shortcuts' is), its words under it. */
function switchRow(spec) {
  const box = el("div", "settings-page__setting settings-page__switches");
  box.dataset.settingsSetting = spec.id;
  const button = el("button", "kit-switch", spec.label);
  button.type = "button";
  button.setAttribute("role", "switch");
  button.dataset.settingsSwitch = spec.id;
  const hint = el("p", "settings-page__hint", spec.hint);
  hint.id = `settings-${spec.id}-hint`;
  button.setAttribute("aria-describedby", hint.id);
  // Read back after each press: where the browser refuses storage, the
  // setting stays as it was, and so does the switch.
  const sync = () => button.setAttribute("aria-checked", String(spec.get()));
  button.addEventListener("click", () => {
    spec.set(button.getAttribute("aria-checked") !== "true");
    sync();
  });
  box.append(button, hint);
  return { box, sync };
}

/* ── The page ──────────────────────────────────────────────────────── */

function start() {
  const root = document.querySelector("[data-settings-page]");
  if (!root) return;
  // "Your marks" and H, as on every page where Study is on, and the retired
  // keys' clean-up (note-settings.js).
  initNoteSettings();
  root.replaceChildren();

  const study = section("study", "Study");
  const drawn = STUDY_SETTINGS.map((spec) => ({ spec, ...(spec.kind === "switch" ? switchRow(spec) : choiceRow(spec)) }));
  for (const { box, sync } of drawn) {
    sync();
    study.append(box);
  }
  root.append(study);

  // Another tab's choice (the Greek tab, a Greek search, a sheet's More, or
  // this page open twice). A null key is storage cleared.
  window.addEventListener("storage", (e) => {
    for (const { spec, sync } of drawn) if (e.key === null || spec.keys.includes(e.key)) sync();
  });

  if (document.documentElement.dataset.account === "open") {
    const account = section("account", "Account");
    const line = el("p", "", "Sign in, set up your synced Notebook, and manage your devices in ");
    const link = el("a", "", "Account and devices");
    link.href = "/account/";
    line.append(link, ".");
    account.append(line);
    root.append(account);
  }

  // The page is drawn after the browser has looked for the address's #part
  // (#study, #account), so go to it now. A fragment that isn't valid
  // percent-encoding names no part and is left alone (SEC4-2).
  let id = "";
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    /* no part */
  }
  const target = id && document.getElementById(id);
  if (target && root.contains(target)) target.scrollIntoView({ block: "start" });
}

// A failure is only logged: what was drawn stays, and the gate stands down
// only when the module can't load.
export const ready = Promise.resolve()
  .then(start)
  .catch((err) => console.error("Study: All settings didn’t draw", err));
