// src/scripts/desk/sheets/sheet-page.js
//
// What /sheets/ still draws (sheets.astro). Since Featherboa's Phase 11d a
// sheet and the list of sheets are places of Study, and the page's head
// script forwards there, a shared sheet on a computer
// included (Study's `?shared` place, shared-sheet.js). Phase 13 took the
// page's own list, editor, and versions view away with their last use, the
// Sheets tour, which runs in Study since then (SH-40). Two things are left:
//
// - **The presenter view's window**, `/sheets/?id=<id>&view=presenter`
//   (`showPresenterView`, sheet-present.js; sheets/CLAUDE.md, rule 20),
//   which present mode opens beside the room's screen. desk-gate.js loads
//   this file for it on a computer, when the page
//   carries [data-sheet-page]. It reads the sheet from this browser's
//   notebook and writes nothing.
// - **A shared sheet on a phone or tablet** (BVJ, 2026-11-08, Audit 6 NB6-8,
//   from a mock): the one way the desk's code reaches a phone.
//   sheet-share-gate.js imports this file there for a shared link alone and
//   calls `showSharedOnPhone`, which never opens the notebook. The sheet is
//   shown to read, with Present (no presenter view; taps step it), Print…
//   and Share… (the phone's share sheet, with the same link) in one row that
//   scrolls with the page. Nothing that saves: no Import, Copy, Save as, or
//   link to Study, and no paper, code or answer key choices. Since
//   Featherboa's Phase 11f it is drawn as Study draws a sheet in a narrow
//   pane: the kit's buttons, the copy tabs over the paper, and the paper on
//   a tinted desk (`copyTabs`, `scopeChoices`; sheets-page.css).
//
// A page being forwarded (`<html data-forwarding>`) draws nothing. Any other
// address that reaches this file (one the head script couldn't read, or
// `view=presenter` naming no sheet) says where the sheets are now
// (`whereSheetsAre`).
//
// The paper is the reader's (`localStorage['lit-sheet-paper']`, named in
// /privacy's paragraph; sheets/CLAUDE.md, rule 19): a phone prints on it,
// guessed from the reader's languages until Study's More chooses one.

import { COPIES, COPY_NAMES, defaultPaper, PAPERS, pageRule, paperHead, paperName } from "../../../lib/desk-sheet-copy.mjs";
import { ShareError, SHARE_ERRORS, openShare, shareLink } from "../../../lib/desk-sheet-share.mjs";
import { sheetName } from "../../../lib/desk-sheet-passages.mjs";
// Not boot.js, which brings all of desk.css: a phone showing a shared sheet
// adds only the sheets' look, and the presenter's window loads boot.js in
// `start()` (Audit 8, LG8-10). boot.js's reference previews come along here directly.
import { deskCtx as ctx } from "../desk-ctx.js";
import { addSheetViewStyle } from "./sheet-view-style.js";
import { standDown } from "../../desk-frame.js";
import "../../ref-preview.js";
import { renderCopy } from "./sheet-copy.js";
import { openPresentation, showPresenterView } from "./sheet-present.js";
import { SHARE_SCOPE_NAMES } from "./sheet-share-dialog.js";
import { openStore } from "../store.js";
import { buttons, chosenMark, describe, make } from "../dom.js";

// The phone's buttons are the kit's (Phase 11f; SH-45): plain, but Share…,
// the one filled.
const button = buttons("kit-btn kit-btn--plain");

const PAPER_KEY = "lit-sheet-paper";
const BASE = String(import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");

function storedPaper() {
  try {
    return paperName(localStorage.getItem(PAPER_KEY));
  } catch (_) {
    return null;
  }
}

/**
 * The paper's @page rule, as the page's last style so it outranks print.css:
 * with a sheet's running head (paperHead), its head and foot too (OS-21).
 */
function setPaper(paper, head = null) {
  let style = document.getElementById("sheet-paper");
  if (!style) {
    style = make("style");
    style.id = "sheet-paper";
    document.head.append(style);
  }
  style.textContent = pageRule(paper, { head });
  document.documentElement.style.setProperty("--sheet-paper-width", PAPERS[paper].width);
  document.documentElement.style.setProperty("--sheet-paper-margin", PAPERS[paper].margin);
}

/** A link to Study's list of sheets, "All sheets" (`/study/?sheets`). */
function allSheets() {
  const a = make("a", null, "All sheets");
  a.href = `${BASE}study/?sheets`;
  return a;
}

/**
 * An address that names no presenter's window: the sheets are Study's places
 * now, so the page says where they are rather than drawing nothing.
 */
function whereSheetsAre(root) {
  const p = make("p", "sheets-page__intro");
  p.append(document.createTextNode("Your sheets are in Study, under "), allSheets(), document.createTextNode("."));
  root.replaceChildren(make("h1", "sheets-page__title", "Sheets"), p);
}

/** The presenter view's window (rule 20): the sheet from this browser's notebook, or why it isn't there. */
async function showPresenter(root, store, id) {
  let sheet = null;
  try {
    sheet = await store.get(id);
  } catch (_) {}
  if (sheet?.kind !== "sheet") {
    const p = make("p", "sheets-page__intro");
    p.append(
      document.createTextNode("This sheet isn’t in this browser’s Notebook. It may have been deleted, or made in another browser. See "),
      allSheets(),
      document.createTextNode(" in Study."),
    );
    root.replaceChildren(make("h1", "sheets-page__title", "Sheet not found"), p);
    return;
  }
  await showPresenterView({ root, sheet, store });
}

/**
 * The copy tabs over a phone's paper (Phase 11f; SH-44): the kit's tabs, as
 * Study's copies bar draws them (`copiesBar` in sheet-editor.js), one for each
 * copy the link holds, so a participant link names its one copy too. One Tab
 * stop; the arrows, Home, and End choose. `panel` is the paper's box, the
 * tabs' panel, and `choose(key)` draws the copy chosen.
 */
function copyTabs(copies, current, panel, choose) {
  const row = make("div", "kit-tabs sheets-page__copies");
  row.setAttribute("role", "tablist");
  row.setAttribute("aria-label", "Which copy the page shows");
  const tabs = copies.map((key) => {
    const tab = make("button", "kit-tab", COPY_NAMES[key]);
    tab.type = "button";
    tab.id = `sheetsPageCopy-${key}`;
    tab.dataset.copy = key;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    tab.addEventListener("click", () => pick(key));
    return tab;
  });
  let shown = current;
  const mark = () => {
    for (const tab of tabs) {
      const on = tab.dataset.copy === shown;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    }
    panel.setAttribute("aria-labelledby", `sheetsPageCopy-${shown}`);
  };
  const pick = (key) => {
    if (key === shown) return;
    shown = key;
    mark();
    choose(key);
  };
  row.addEventListener("keydown", (e) => {
    const at = tabs.indexOf(document.activeElement);
    if (at < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = tabs[(to + tabs.length) % tabs.length];
    pick(next.dataset.copy);
    next.focus();
  });
  row.append(...tabs);
  mark();
  return row;
}

/**
 * What a phone's Share… sends from a leader link (Audit 8 decision 5): the
 * kit's outlined row of choices (Phase 11f; SH-45; Q398), one value, as the
 * Display tray's rows are: one Tab stop, and the arrows, Home, and End choose
 * as they move.
 * Its label is the Share dialog's, "What to share." `choose(value)` keeps it.
 */
function scopeChoices(current, choose) {
  const box = make("div", "sheets-page__scope");
  const label = make("span", "sheets-page__scope-label", "What to share");
  label.id = "sheetsPageScopeLabel";
  const group = make("div", "kit-choices kit-segments");
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-labelledby", label.id);
  const radios = SHARE_SCOPE_NAMES.map(([value, name]) => {
    const radio = make("button", "kit-tab", name);
    radio.type = "button";
    radio.prepend(chosenMark());
    radio.dataset.scope = value;
    radio.setAttribute("role", "radio");
    radio.addEventListener("click", () => pick(value));
    return radio;
  });
  let chosen = current;
  const mark = () => {
    for (const radio of radios) {
      const on = radio.dataset.scope === chosen;
      radio.setAttribute("aria-checked", String(on));
      radio.tabIndex = on ? 0 : -1;
    }
  };
  const pick = (value) => {
    if (value === chosen) return;
    chosen = value;
    mark();
    choose(value);
  };
  group.addEventListener("keydown", (e) => {
    const at = radios.indexOf(document.activeElement);
    if (at < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const to = step ? at + step : { Home: 0, End: radios.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = radios[(to + radios.length) % radios.length];
    pick(next.dataset.scope);
    next.focus();
  });
  group.append(...radios);
  box.append(label, group);
  mark();
  return box;
}

/**
 * A shared sheet on a phone or tablet, drawn from the link alone. `scope` is
 * the share's ("leader" or "participant"); a participant share holds that
 * copy only. `sharedKey` is a participant share's `answerKey` (E122): the
 * sharer sent the answer key, so the copy ends with it, on screen and on
 * paper. `fragment` is the link's, which Share… forwards. `own` is a reader's
 * own sheet, opened by an app (`showSharedOnPhone`).
 */
async function drawShared(root, { sheet, scope, sharedKey = false, fragment, own = false }) {
  const copies = scope === "participant" ? ["participant"] : COPIES;
  let copy = copies[0];
  const paper = storedPaper() ?? defaultPaper(navigator.languages ?? [navigator.language]);
  // The words the paper prints in its margins (OS-21).
  setPaper(paper, paperHead(sheetName(sheet)));

  const bar = make("div", "sheets-page__bar");
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Presenting, printing, and sharing");
  // Present and Print… plain, and Share… the one filled, as BVJ's layout A
  // had it (queue Q371).
  const present = button("Present");
  present.title = "Show this sheet to a room, full screen, one part at a time";
  const print = button("Print…");
  const share = button("Share…", "kit-btn kit-btn--filled");
  share.title = "Send this sheet’s link with your phone’s share sheet";
  const status = make("span", "sheets-page__status");
  status.setAttribute("role", "status");
  const actions = make("div", "sheets-page__actions");
  actions.append(present, print, share, status);
  const hints = [
    describe(present, "Shows this sheet to a room, full screen, one part at a time."),
    describe(share, "Sends this sheet’s link with your phone’s share sheet."),
  ];
  // A leader link forwarded goes as the participant's copy unless the reader
  // says otherwise (BVJ, 2026-11-10, Audit 8 decision 5).
  let chosen = "participant";
  const scopeChoice = scope === "leader" ? scopeChoices(chosen, (v) => { chosen = v; }) : null;
  // What Share… sends, then the three buttons; the copy tabs stand over the
  // paper instead, as Study's copies bar does (Phase 11f; queue Q372).
  bar.append(...(scopeChoice ? [scopeChoice] : []), actions, ...hints);

  // The paper on a tinted desk, the copy tabs over it, as Study draws a sheet
  // in a narrow pane (SITE-FEATHERBOA.md, "Shared sheets"): the answer key's
  // line quiet on the desk above the page. The paper's box is the tabs' panel.
  const paperBox = make("div", "sheets-page__paper");
  paperBox.id = "sheetsPagePaper";
  paperBox.setAttribute("role", "tabpanel");
  // While the sharer's answer key is on the paper, a quiet line says where it prints.
  const keyNote = make("p", "sheets-page__key-note", "The answer key prints as the last page.");
  keyNote.hidden = true;
  const tabs = copyTabs(copies, copy, paperBox, (v) => {
    copy = v;
    draw();
  });
  const desk = make("div", "sheets-page__desk");
  desk.append(keyNote, paperBox);
  root.classList.add("sheets-page--phone");
  root.replaceChildren(sharedBanner(own), bar, tabs, desk);

  let seq = 0;
  let ready = Promise.resolve();
  function draw() {
    const n = ++seq;
    paperBox.setAttribute("aria-busy", "true");
    ready = renderCopy(sheet, { copy, codes: true, answerKey: sharedKey && copy === "participant" })
      .then((el) => {
        if (n !== seq) return;
        paperBox.replaceChildren(el);
        keyNote.hidden = !el.querySelector(":scope > .sheet-copy__key");
        document.title = `${sheetName(sheet)}, ${COPY_NAMES[copy].toLowerCase()} | Liberation and Inclusion Translation`;
      })
      .catch((err) => {
        console.error("Study: the sheet couldn't be drawn", err);
        if (n === seq) paperBox.replaceChildren(make("p", "sheets-page__empty", "This sheet couldn’t be drawn. Reload the page to try again."));
      })
      .finally(() => {
        if (n === seq) paperBox.removeAttribute("aria-busy");
      });
    return ready;
  }

  let quiet = 0;
  function say(text) {
    clearTimeout(quiet);
    status.textContent = text;
    quiet = setTimeout(() => { status.textContent = ""; }, 6000);
  }

  // Present with taps and no presenter view, which would need the sheet in a
  // notebook (rule 20).
  let presenting = null;
  present.addEventListener("click", async () => {
    if (presenting) return;
    presenting = openPresentation({
      sheet,
      store: null,
      fullscreen: true,
      touch: true,
      onClose: () => {
        presenting = null;
        if (!root.contains(document.activeElement)) present.focus();
      },
    });
    await presenting;
  });
  print.addEventListener("click", async () => {
    await ready;
    window.print();
  });
  share.addEventListener("click", () => sharePhone(sheet, fragment, say, { received: scope, chosen }));

  await draw();
}

/**
 * On a phone, Share… hands a link to the phone's share sheet (NB6-8). A
 * participant link is forwarded as it came, so a participant share stays one.
 * A leader link is forwarded as the participant's copy unless the reader
 * chose the leader's copy (BVJ, 2026-11-10, Audit 8 decision 5); that
 * version is made by shareLink, never by hand, and without the answer key,
 * which only the Share dialog's box sends (E122). A participant link that
 * came with the key keeps it, being forwarded as it came. Where there is no
 * share sheet, it copies the link instead.
 */
async function sharePhone(sheet, fragment, say, { received, chosen }) {
  let url = `${location.origin}${BASE}sheets/#${fragment}`;
  if (received === "leader" && chosen === "participant") {
    try {
      url = await shareLink(sheet, { origin: location.origin, base: BASE, scope: "participant" });
    } catch (err) {
      console.error("Study: couldn't make the participant's link", err);
      say("The participant’s link couldn’t be made in this browser.");
      return;
    }
  }

  if (navigator.share) {
    try {
      await navigator.share({ title: sheetName(sheet), url });
      return;
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    say("Link copied. Paste it into a message or an email.");
  } catch (_) {
    say("Your browser didn’t allow sharing or copying. Forward the message that held this link instead.");
  }
}

/**
 * "Shared with you." Nothing on a phone saves a sheet (NB6-8), so it only says
 * where to; over a reader's own sheet (`own`) it says only that (BVJ,
 * 2026-12-02).
 */
function sharedBanner(own) {
  const box = make("div", "sheets-page__shared");
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", own ? "About this sheet" : "A shared sheet");
  const p = make("p");
  if (own) p.textContent = "To change this sheet, open Study on a computer.";
  else p.append(make("strong", null, "Shared with you. "), document.createTextNode("To keep a copy or change it, open this link on a computer."));
  box.append(p);
  return box;
}

async function start() {
  const root = document.querySelector("[data-sheet-page]");
  // On its way to Study (sheets.astro's head script): nothing drawn, and no
  // history written, which could stop that.
  if (!root || document.documentElement.hasAttribute("data-forwarding")) return;
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  if (params.get("view") !== "presenter" || !id) {
    whereSheetsAre(root);
    return;
  }
  // All of the desk's styles, which the presenter view draws its previews of
  // the room's screens with. desk-gate.js starts this download beside this file's.
  try {
    (await import("../boot.js")).addDeskStyle();
  } catch (err) {
    console.error("Study: the desk's styles didn't load", err);
    standDown(); // the page's "Loading" line gives way to its note (BA153)
    return;
  }
  let store = null;
  try {
    store = await openStore({ ctx });
  } catch (err) {
    console.error("Study: the notebook didn’t open", err);
  }
  if (!store) {
    root.replaceChildren(
      make("h1", "sheets-page__title", "Presenter view"),
      make("p", "sheets-page__empty", "This browser isn’t letting the site keep a Notebook, so the presenter view can’t find the sheet. Private windows sometimes don’t. Present from a regular window."),
    );
    return;
  }
  await showPresenter(root, store, id);
}

/**
 * A shared sheet on a phone or tablet (NB6-8): read from the link, shown
 * without the notebook, which is never opened. Called by sheet-share-gate.js,
 * which says when the sheet is the reader's `own`, opened by an app; nothing
 * the viewer shares says so.
 */
export async function showSharedOnPhone(root, fragment, { own = false } = {}) {
  addSheetViewStyle();
  let opened;
  try {
    opened = await openShare(fragment, ctx());
  } catch (err) {
    if (!(err instanceof ShareError)) console.error("Study: the shared sheet couldn't be read", err);
    else if (err.detail) console.warn("Study: the shared sheet was refused:", err.detail);
    root.replaceChildren(
      make("h1", "sheets-page__title", own ? "Your sheet" : "A shared sheet"),
      make("p", "sheets-page__intro", err instanceof ShareError ? err.message : SHARE_ERRORS.invalid),
    );
    return;
  }
  await drawShared(root, { sheet: opened.sheet, scope: opened.scope, sharedKey: opened.answerKey, fragment, own });
}

// desk-gate.js loads this file only with the desk on; a phone imports it for
// showSharedOnPhone alone.
if (document.documentElement.dataset.desk === "on") start();
