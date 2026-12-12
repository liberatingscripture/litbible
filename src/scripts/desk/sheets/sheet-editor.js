// src/scripts/desk/sheets/sheet-editor.js
//
// The sheet editor (STUDY-DESK.md, S1; "Order of work", 3f), which Study's
// Sheets pane holds (sheet-pane.js). What only a pane has is the host's and
// handed in (S12, part 1, step 1): which sheet it shows (`getSheet`,
// `setSheet`), the suffix that keeps its ids apart, moving a LIT pane to a
// passage, and hearing when the sheet shown changes (`onSheetChange`, which
// the pane's "Add to sheet" target follows). A sheet is one record (STUDY-DESK-FORMAT.md, "Sheets (kind
// 9)"), changed only through src/lib/desk-sheets.mjs and saved like any other
// record, so trash, undo (Ctrl+Z and the undo bar), merging and other tabs
// all work as they do for notes. Built to run inside another page: it takes
// its store, context and a place to remember which sheet it shows, and draws
// nothing outside its own element.
//
// - **The editor shows one sheet, or the list of them.** Which one is the
//   host's to keep (in Study, the layout's `setPaneSheet`), so the page
//   opens on it again.
// - **A sheet is drawn as its page** (Featherboa's Phase 11; SITE-FEATHERBOA.md,
//   "A sheet's page"): under the sheet's row, the copies bar ("Leader’s copy,"
//   "Participant’s copy," and at its right end the template's name and the
//   saved line), then the desk, a tinted surface holding the white page at the
//   paper's proportions, its head and parts set as they print
//   (desk-sheet-page.css). The part last focused or pressed is chosen
//   (sheet-cards.js's `choose`): its bar and its controls line show. The
//   participant's copy leaves out what only the leader's prints. Which copy
//   the page shows is the editor's alone, never stored.
// - **The sheet's row is sheet-row.js** (Phase 11c): the sheet's name, then
//   Print…, Share…, a filled Present, and More (Copy, Save as, the codes and
//   the answer key, the paper, the Text size, and Save as template), acting
//   in place. /sheets' own editor, with a row of its own, went in
//   Featherboa's Phase 13 (SH-40).
// - **Passages come from the live text** (format rule 1): a passage module
//   holds a reference, and its words are read from the chapter's Chapter View
//   page whenever it is drawn (desk-sheet-passages.mjs's locatePassage). They
//   are added from the LIT pane's verse menu or a selection ("Add to sheet",
//   offered while a sheet is open), by typing a reference, or from the
//   notebook's notes, highlights and bookmarks.
// - **Your own text between**, formatted, in text and question modules
//   (sheet-text.js); a question has its answer (always the leader's) and
//   lines to write on; space to write and page breaks too.
// - **What the sheet knows about the LIT** (3h; sheet-lit.js): a passage's
//   blanks and which of its footnotes print, the key terms box, and the
//   license card with the commercial check. Those cards are told whenever the
//   sheet changes (`sheetChanged`), since each reads the rest of the sheet.
// - **New sheets start from a template** (M9; desk-sheet-templates.mjs): New
//   sheet opens a short list in place, and a choice makes the sheet. Study's
//   New sheet… opens the same list (`newSheet`, which place-pane.js's
//   `startNew` calls).
// - **The list of sheets is my-sheets.js** (Audit 6, LG6-2): the sheets and
//   the reader's templates, their rows' actions, and the template chooser.
//   `showList` here clears the sheet view and hands it `listHost`.
// - **"Save as template" is the sheet's own** (E208): with the other actions
//   on the whole sheet, never on the list's rows: More's last line
//   (`keepShortWhy`, `saveAsTemplate`).
// - **The passage form and "From my notes…" are add-forms.js** (Audit 6,
//   LG6-2): they read a reference or the notebook and draw their choices;
//   where a part goes, and the change that adds it, are handed in as
//   `addHost`.
// - **The add bar is add-bar.js, and each card's body is part-cards.js**
//   (Audit 6, LG6-2): the bar's buttons and the two forms under it, and a
//   passage, text, question, space or key terms body with the header's
//   minutes and Leader only. The card around a body (its Move and Remove,
//   dragging, the gap's pill) and keeping the cards in line with the sheet
//   are sheets/sheet-cards.js (Audit 8, LG8-8), handed what they need from
//   here; what a move, a removal or the gap's menu does stays here.
// - **Another tab on the same sheet** (S12, part 4): the question asked
//   before opening it and the line on a part changed under the reader's
//   typing are sheets/sheet-conflict.js (Audit 8, LG8-8); when to ask and
//   when to draw the line stay here (`openSheet`, `draw`).
// - **A template's parts hold no text, only a prompt** (SH5-2): an empty
//   part shows its module's `prompt` as the editor's placeholder, and a part
//   holding only its heading shows it dimmed under the heading, until the
//   leader types there (or, under a heading, a passage follows it). The
//   prompt is the module's own field, which nothing prints, copies or
//   presents, so the reading part's "Add the passage with Passage…" may
//   name the editor's tools (BA70).
// - **A new part goes right after the part last worked in** (last focused or
//   clicked on this sheet), or at the end when there is none. **A passage
//   goes where the sheet says, not where the leader last clicked** (SH5-3):
//   right after the part last worked in only when that part is itself a
//   passage, so a second passage follows the one being edited; otherwise
//   after the last passage, or on a sheet with none, after the template's
//   reading part, so it lands under "Reading", not after "Closing" (BA69),
//   else at the end.
// - **Drag into order** by a module's header (BVJ, 2026-11-08; the grip
//   alone until then), or Move up and Move down.
// - **Saves as you go**: every change is saved at once, typing a moment after
//   it pauses. A change made elsewhere (another pane on the same sheet,
//   another tab, an undo) redraws only the modules it touched, and never the
//   one being typed in.
// - **Except the Sheets tour's own sheet** (E63; `setExample`;
//   sheets/sheet-tour.js): while the tour's example mode is on, a change to
//   the new sheet not yet written (`draft`) is made in memory and it stays
//   unwritten, which nothing writes (`persistDraft` does nothing), so the
//   sheet the tour shows goes when the tour destroys the editor. A sheet the
//   reader opens meanwhile from the list saves as any sheet does.
// - **A sheet someone shared** (Phase 11d; SH-42; shared-sheet.js, which
//   calls `showShared`): read only and never written, never the host's to
//   keep, its row's "Import into my notebook" in place of Share… and
//   Present, the participant's copy alone for a participant share, and
//   "Shared with you" on the desk in place of the template's description.
//   The License card is left out: the commercial check is the sharer's.

import { iconNode } from "../../../lib/icons.mjs";
import { plannedTotal } from "../../../lib/desk-present.mjs";
import { canEdit, newId } from "../../../lib/desk-records.mjs";
import { SHEET_LIMITS, sheetTextScale } from "../../../lib/desk-sheet-format.mjs";
import {
  addModule,
  createSheet,
  duplicateModule,
  duplicateWhy,
  hasTemplateParts,
  isOwnTemplate,
  sheetFromTemplate,
  makeModule,
  moveModule,
  planSheetChange,
  removeModule,
  setSheetFields,
  sheetTooBig,
  templateFromSheet,
} from "../../../lib/desk-sheets.mjs";
import { TEMPLATES, readingPart, templateAbout, templateModules } from "../../../lib/desk-sheet-templates.mjs";
import { PAPER_FOOT, PAPER_KEY, PAPERS, chapterCodes, defaultPaper, modulesForCopy, paperHead } from "../../../lib/desk-sheet-copy.mjs";
import {
  passageInsertIndex,
  passageReference,
  samePassage,
  sheetName,
  sortSheets,
} from "../../../lib/desk-sheet-passages.mjs";
import { undoEntry } from "../history.js";
import { createLicenseCard, readPassage, sheetFoot } from "./sheet-lit.js";
import { createPageLayout } from "./sheet-page-layout.js";
import { createPagePaper } from "./sheet-page-paper.js";
import { addEditor, editedElsewhere } from "./sheet-tabs.js";
import { askContinue as askContinueView, showConflict as showConflictLine } from "./sheet-conflict.js";
import { newerSheet } from "../../../lib/desk-sheet-tabs.mjs";
import { showNotice, showUndo } from "../undo-bar.js";
import { NOTEBOOK_UPGRADED } from "../store.js";
import { redraw } from "../focus-keep.js";
import { buttons, listTop, make, scroller, setWords } from "../dom.js";
import { onReveal, takeReveal } from "./sheet-reveal.js";
import { openInsertMenu as openInsertMenuAt } from "./insert-menu.js";
import { listProblem, mySheetsList } from "./my-sheets.js";
import { openPassageForm } from "./add-forms.js";
import { createAddBar } from "./add-bar.js";
import { TYPE_NAMES, createSheetCards, headingOf } from "./sheet-cards.js";
import { createSheetRow } from "./sheet-row.js";
import { titleField } from "./title-field.js";
import { setTip } from "../../tip.js";

const button = buttons("desk-sheet__btn");

// The notebook meta value naming the sheets whose template description the
// reader has hidden (E84), newest last, and how many it keeps.
const ABOUT_HIDDEN_KEY = "sheetAboutHidden";
const ABOUT_HIDDEN_MAX = 500;

// The paper the reader prints on (`PAPER_KEY`, desk-sheet-copy.mjs): the
// page is drawn at its width, height, and margins, and Study's sheet's row
// chooses it (More's Paper; sheet-row.js), its one place since All settings
// retired (Q492).

/** Said when the sheet asked for isn't there to open (Q352). */
const GONE_SHEET = "That sheet isn’t in this browser’s Notebook. It may have been deleted.";

/** The reader's paper: the one chosen (More's Paper), else the guess from their languages. */
function readPaper() {
  let kept = null;
  try {
    kept = localStorage.getItem(PAPER_KEY);
  } catch (_) {}
  return PAPERS[kept] ? kept : defaultPaper(navigator.languages);
}

/** The two copies the page shows, as the copies bar names them. */
const PAGE_COPIES = [
  { key: "leader", name: "Leader’s copy" },
  { key: "participant", name: "Participant’s copy" },
];

/** How long typing in the title waits before it is saved. */
const TITLE_DELAY = 500;
/** How long a part brought into view from elsewhere is held there while the page settles (E298). */
const REVEAL_HOLD_MS = 3000;
/** The reader's own hand, which ends that hold at once. */
const HANDS = ["wheel", "touchstart", "pointerdown", "keydown"];


const json = (x) => JSON.stringify(x);

/* ── The editor ───────────────────────────────────────────────────────── */

/**
 * @param {{ store: object | null, ctx: () => { client: string, contentVersion: string },
 *   idSuffix: string, getSheet: () => string | null, setSheet: (id: string | null) => void,
 *   showPassage?: ((passage: object) => void) | null, onSheetChange?: () => void,
 *   onTour?: (() => void) | null, askFirst?: boolean }} options
 *   `getSheet` and `setSheet` are which sheet the editor shows, kept by the host;
 *   `idSuffix` keeps its element ids apart from another editor's on the page;
 *   `showPassage` moves the LIT pane to a passage, where there is one;
 *   `onSheetChange` is called whenever the sheet shown, or its record, changes;
 *   `onTour` starts the Sheets tour, and puts its link at the foot of the
 *   list. `askFirst: false` skips the two-tab question for the first sheet
 *   opened (a test's editor, which has no other tab to hear). The sheet's
 *   row is sheet-row.js's: its name, Print…, Share…, Present, and More.
 * @returns {{ el: HTMLElement, sheet: () => object | null, persist: () => void,
 *   contentVersion: () => string, addPassage: (fields: object, target?: object | null) => Promise<false | { message: string, again: boolean }>,
 *   newSheet: () => Promise<void>, startFrom: (template: string | object) => void,
 *   showList: (options?: { focus?: string | null, chooser?: boolean }) => Promise<void>,
 *   present: () => void, setExample: (on: boolean) => void, unwritten: () => boolean,
 *   choosePart: (id: string | null) => boolean,
 *   showShared: (record: object, options?: object) => void, destroy: () => void }}
 *   `showList` shows the list of sheets in place; `present` shows the sheet
 *   to a room once its row is drawn (`&present` in Study's address);
 *   `setExample`, `unwritten`, and `choosePart` are the Sheets tour's (E63;
 *   sheet-tour.js); `showShared` shows a sheet someone shared (Phase 11d).
 */
export function createSheetEditor({ store, ctx, idSuffix, getSheet, setSheet, showPassage = null, onSheetChange = () => {}, onTour = null, askFirst = true }) {
  const el = make("div", "desk-sheet");
  const live = make("p", "sr-only");
  live.setAttribute("aria-live", "polite");
  const content = make("div", "desk-sheet__content");
  el.append(live, content);

  // A timeout, not a frame, which never comes in a tab that isn't showing
  // (Audit 8, SH8-8; undo-bar.js's `announce` waits the same way).
  const say = (text) => {
    live.textContent = "";
    setTimeout(() => { live.textContent = text; }, 50);
  };

  if (!store) {
    content.append(make("p", "desk-pane__later", "This browser isn’t letting the site keep a Notebook, so sheets can’t be saved here. Private windows sometimes don’t. Open the site in a regular window to keep sheets."));
    return {
      el,
      sheet: () => null,
      persist() {},
      contentVersion: () => ctx().contentVersion,
      addPassage: async () => false,
      async newSheet() {},
      startFrom() {},
      async showList() {},
      setExample() {},
      unwritten: () => false,
      choosePart: () => false,
      destroy() {},
    };
  }

  let sheet = null; // the sheet shown, as last read or saved
  // The newest copy of it read for another tab's change, possibly ahead of
  // `sheet` while this tab's own saves are still landing: what a closing page
  // writes over (Audit 8, DI8-4; `onPagehide`).
  let heard = null;
  // A new sheet not yet written (Audit 6, SH6-7; BVJ, 2026-11-08): New sheet
  // shows it and writes it with its first change, so comparing templates by
  // opening them leaves no "Untitled sheet" behind. From then on it saves as
  // any sheet does.
  let draft = null;
  // The Sheets tour's example mode (E63): changes to an unwritten new sheet
  // (`draft`) are made in memory, and it is never written (`setExample`).
  let example = false;
  // A sheet someone shared (`showShared`; Phase 11d): { scope, answerKey,
  // take, why }, or null. Nothing of it is ever written.
  let shared = null;
  let lastModule = null; // the part last focused or clicked on this sheet
  let insertMenu = null; // the gap pill's open menu: { close(refocus) } (DK6-2)
  const closeInsertMenu = () => insertMenu?.close(false);
  // The passage form open under a card, from the gap's "Add" pill (BVJ,
  // 2026-11-08): `after` is that card's part, `target` where its next passage
  // goes (moved on past each one added, so several land in order), and `el`
  // the form, put back on the card whenever the card is drawn again.
  let insertForm = null;
  // The reading part whose form, opened by itself, the leader closed with ×
  // or Escape on this sheet, so it stays closed until the sheet is opened again.
  let readingDismissed = null;
  let destroyed = false;
  let seq = 0; // bumped when the pane switches between the list and a sheet
  const now = () => new Date().toISOString();
  const opCtx = () => ({ now: now(), ...ctx() });

  /**
   * Where a new part goes: after the part last worked in, else at the end.
   * A passage follows the part last worked in only when that part is a
   * passage; otherwise it goes where passageInsertIndex puts it (BA69, SH5-3).
   */
  const insertIndex = (s, { passage = false } = {}) => {
    const at = lastModule ? s.modules.findIndex((x) => x.id === lastModule) : -1;
    if (passage) return at >= 0 && s.modules[at]?.type === "passage" ? at + 1 : passageInsertIndex(s);
    return at >= 0 ? at + 1 : s.modules.length;
  };

  const me = {
    sheet: () => sheet,
    persist: () => persistDraft(),
    contentVersion: () => ctx().contentVersion,
    /**
     * Add a passage after the part last worked in, or, given a `target`
     * ({ after: id }, a card's passage form), right after that part; the
     * target is moved on to the passage added, so the next lands after it.
     * Resolves false when it wasn't added, else { message, again }: the one
     * message saying so, which is announced. Adding one already on the sheet
     * adds it again and says so in that same message, never in a second one,
     * and the caller shows it, so it is seen as well as heard (BA75).
     */
    addPassage: async (fields, target = null) => {
      if (!sheet || !canEdit(sheet)) return false;
      const again = sheet.modules.some((m) => m.type === "passage" && samePassage(m, fields));
      const message = `${passageReference(fields)} added${again ? " again; it was already on the sheet" : ""}.`;
      const mod = makeModule("passage", fields);
      const where = (s) => {
        const i = target?.after ? s.modules.findIndex((x) => x.id === target.after) : -1;
        return i >= 0 ? i + 1 : insertIndex(s, { passage: true });
      };
      const ok = await change((s) => addModule(s, mod, where(s), opCtx()), {
        announce: message,
        after: () => cards.get(mod.id)?.el.scrollIntoView({ block: "nearest" }),
      });
      if (ok && target) target.after = mod.id;
      return ok && { message, again };
    },
    /**
     * Put on the parts a tab beside offers (Featherboa's Phase 11e; ST-45,
     * ST-46; sheets/sheet-offers.js says what an offer is): made by
     * `offer.parts` over the sheet as saved, inside the one change that adds
     * them, so nothing another tab put on meanwhile goes on twice and one
     * Ctrl+Z takes them all back. They land before the part `before` names
     * (a drop between parts), at the end (`before` null: a drop under the
     * last), or, with no `before` (a button), after the part chosen on the
     * page, else at the end. The last part added is chosen, so the next
     * lands after it; focus stays where it is. Resolves true when parts went
     * on; when none can, `offer.none` says why on the undo bar.
     */
    putParts: async (offer, { before } = {}) => {
      if (destroyed || !sheet || shared || readOnly || !canEdit(sheet) || !offer) return false;
      const chapters = await offer.ready;
      if (destroyed || !sheet || shared) return false;
      const first = offer.parts(sheet, chapters);
      if (!first.parts.length) {
        showNotice(offer.none(first));
        return false;
      }
      let made = first;
      const ok = await change(
        (s) => {
          made = offer.parts(s, chapters);
          let at = landing(s, before);
          return made.parts.reduce((acc, m) => addModule(acc, m, at++, opCtx()), s);
        },
        {
          announce: offer.said(first),
          after: () => {
            const last = made.parts[made.parts.length - 1]?.id ?? null;
            if (last && cards.has(last)) {
              lastModule = last;
              sheetCards.choose(last);
            }
            cards.get(made.parts[0]?.id)?.el.scrollIntoView({ block: "nearest" });
          },
        },
      );
      if (ok && made.parts.length) offer.done?.(made);
      // Another tab put the same on meanwhile: the sheet as saved took none.
      else if (ok) showNotice(offer.none(made));
      return ok && made.parts.length > 0;
    },
  };

  /**
   * Where offered parts land (`putParts`): before the part `before` names, at
   * the end for `before` null, and with no `before` after the part chosen on
   * the page (ST-45), else at the end. A part gone meanwhile means the end.
   */
  const landing = (s, before) => {
    if (before === undefined) {
      const at = s.modules.findIndex((x) => x.id === sheetCards.chosen());
      return at >= 0 ? at + 1 : s.modules.length;
    }
    const at = before ? s.modules.findIndex((x) => x.id === before) : -1;
    return at >= 0 ? at : s.modules.length;
  };

  // ---- saving ----

  let saving = Promise.resolve();
  /** The changes asked for whose write hasn't landed, in the order asked (BA72). */
  const pending = new Set();
  const status = make("span", "desk-sheet__saved");
  // Saving… and Saved are for the eye: each autosave would otherwise be read
  // out between a typist's phrases (DK-14). A failure is said through `say`.
  status.setAttribute("aria-hidden", "true");

  /**
   * Apply an operation to the sheet and save it. Saves run one after
   * another, each on the sheet as the notebook holds it. Resolves true when
   * the change was saved (or changed nothing). `source` is the module whose
   * own card made the change, which then isn't redrawn: it already shows it,
   * and redrawing would drop a click on its buttons that is under way.
   */
  // `quiet` is for a write the reader didn't make (a passage's first
  // comparison copy, S2): saved without an undo step, so Ctrl+Z never takes
  // it away only to have it written straight back.
  //
  // The operation is applied to the sheet as the notebook holds it, read in
  // the same transaction as the write, never to this pane's copy (BA129):
  // another tab may have saved the sheet's other parts since this one last
  // heard, and its message may never come (a frozen tab, no
  // BroadcastChannel). And `sheet` changes only once a save has landed, so a
  // save that fails leaves the pane on the last saved copy and every later
  // edit still saves (BA128).
  //
  // The write starts when the change is asked for, not once the saves before
  // it have landed: a tab being closed runs nothing after that (BA72), and the
  // store opens its transaction before its first await. IndexedDB runs
  // transactions on the same records in the order they were opened, each
  // reading the sheet as the one before left it, so the saves still land one
  // after another; only this pane's bookkeeping waits its turn.
  function change(op, { announce = null, after = null, source = null, quiet = false } = {}) {
    if (destroyed || !sheet || shared) return Promise.resolve(false);
    if (example && draft) return Promise.resolve(changeInMemory(op, { after, source }));
    const n = seq;
    const id = sheet.id;
    // A new sheet's first change writes it first, as its own undo step, so
    // undoing the change leaves the sheet; should that write fail, the change
    // is made over the unsaved sheet instead.
    const base = draft;
    persistDraft();
    const write = store.change(
      async ({ get }) => {
        const plan = planSheetChange((await get(id)) ?? base, op);
        if (plan.changed && !quiet) setWords(status, "Saving…");
        return plan;
      },
      { record: !quiet },
    );
    write.catch(() => {}); // reported below, in turn
    const asked = { op, id };
    pending.add(asked);
    const landed = () => pending.delete(asked);
    write.then(landed, landed);
    const run = saving.then(async () => {
      let made;
      try {
        made = await write;
      } catch (err) {
        console.error("Study: the sheet couldn’t be saved", err);
        if (n === seq && !destroyed) failed(err, source);
        return false;
      }
      if (n !== seq || destroyed) return false;
      if (made.gone) {
        // Deleted here or in another tab.
        toList();
        return false;
      }
      if (made.refused) {
        console.error("Study: the sheet refused a change", made.refused);
        // Seen beside Saved as well as heard, as a failed save is (CP-13).
        const why = made.refused.message ?? "";
        status.textContent = /holds at most \d+ modules/.test(why)
          ? `A sheet holds at most ${SHEET_LIMITS.modules} parts.`
          : /at most one key terms/.test(why)
            ? "A sheet has one key terms box, and it has one already."
            : "That change couldn’t be made, so the sheet is as it was. Reload the page, then try again.";
        say(status.textContent);
        return false;
      }
      const moved = json(made.sheet) !== json(sheet);
      sheet = made.sheet;
      if (moved) onSheetChange();
      if (made.changed && !quiet) setWords(status, "Saved");
      if (source && made.changed) {
        const card = cards.get(source);
        const m = sheet.modules.find((x) => x.id === source);
        // Its head shows the change already (minutes, Leader only), so its key
        // follows, or the next change would rebuild the card (SH8-4).
        if (card && m) sheetCards.settled(m.id, m);
      }
      if (moved) draw();
      if (!made.changed) return true;
      after?.();
      if (announce) say(announce);
      return true;
    });
    saving = run.catch(() => false);
    return run;
  }

  /**
   * A change to the tour's sheet in the Sheets tour's example mode (E63;
   * `setExample`): planned over the sheet shown, which stays an unwritten
   * draft, and drawn. Nothing is saved, said, or put in the history, so the
   * tour's sheet goes when it ends. True when it was made (or changed
   * nothing), false when the sheet refused it.
   */
  function changeInMemory(op, { after = null, source = null } = {}) {
    const plan = planSheetChange(sheet, op);
    if (plan.gone || plan.refused) return false;
    if (!plan.sheet || !plan.changed) return true;
    sheet = plan.sheet;
    draft = sheet;
    onSheetChange();
    // As when a save lands: the card that made the change already shows it.
    if (source) {
      const card = cards.get(source);
      const m = sheet.modules.find((x) => x.id === source);
      if (card && m) sheetCards.settled(source, m);
    }
    draw();
    after?.();
    return true;
  }

  /**
   * A save failed, so nothing of it was kept: say why, and put the part that
   * made it back to its saved text, so the page shows what a reload would
   * (BA128).
   */
  function failed(err, source) {
    // A newer Study Desk opened the notebook in another tab (Audit 8, DI8-5):
    // trying again can't help until a reload, and the words stay on screen,
    // not taken back, so they can be copied first.
    if (err?.name === NOTEBOOK_UPGRADED) {
      status.textContent = "Not saved: a newer version of Study opened in another tab. Copy anything you need from here, then reload this page.";
      say(status.textContent);
      return;
    }
    status.textContent = sheetTooBig(err)
      ? `Not saved: this sheet is too big to save (${SHEET_LIMITS.bytes / 1024} KB). Remove some text or blanks.`
      : source && cards.has(source)
        ? "Not saved, so that change was taken back. Try it again."
        : "That change wasn’t saved. Try it again.";
    say(status.textContent);
    const card = source ? cards.get(source) : null;
    if (!card || !sheet || !moduleList) return;
    const focused = card.inst?.hasFocus?.();
    card.inst?.destroy?.();
    card.el.remove();
    cards.delete(source);
    draw();
    if (focused) cards.get(source)?.inst?.focus?.();
  }

  /**
   * Read the sheet again, for a change made elsewhere, and redraw what moved.
   * Also run when the tab comes back into view, since a frozen tab, or one
   * without BroadcastChannel, never hears another tab's save (BA129).
   * `origin` is the store's: "this-tab" is another Sheets pane here.
   */
  async function refresh(origin = "other-tab") {
    // A shared sheet is in no notebook, so there is nothing to read again.
    if (!sheet || draft || shared) return;
    // While this tab's saves are landing, the sheet is read at once too, for
    // `heard` alone (DI8-4): a read waits only for the writes asked before it,
    // so it holds them, and a closing page then writes over the other tab's
    // change rather than a copy from before it. `sheet` still waits for this
    // tab's saves, so a failed one leaves it on the last saved copy (BA128).
    if (pending.size) {
      const n = seq;
      try {
        const early = await store.get(sheet.id);
        if (n === seq && early?.kind === "sheet") heard = newerSheet(heard, early);
      } catch (_) {}
    }
    await saving;
    if (!sheet) return;
    const n = seq;
    let record = null;
    try {
      record = await store.get(sheet.id);
    } catch (_) {
      return;
    }
    if (n !== seq || destroyed || !sheet) return;
    if (record?.kind !== "sheet") {
      // Deleted here or in another tab.
      toList();
      return;
    }
    if (json(record) === json(sheet)) return;
    sheet = record;
    onSheetChange();
    draw(origin === "this-tab" ? "pane" : "tab");
    revealAsked();
  }

  /**
   * Parts another pane put on this sheet, brought into view and the last
   * chosen, its green bar marking it (E298; `askReveal`, sheet-reveal.js):
   * Study's Search tab asks once it has written them, and this takes the
   * ask when the sheet is drawn with them, opened for it or shown already.
   * Only the sheet's own scroller moves, never the page, which keeps
   * Study's title row at the window's top. The part's top goes a quarter of
   * the way down what shows of the sheet, unless it is above that line
   * already, so it is never left at the window's foot, even wholly in view
   * there (BVJ, 2026-12-08: “it should be higher on the screen, not right at
   * the bottom”). Focus stays where it is.
   */
  function revealAsked() {
    if (!sheet || draft || destroyed) return;
    const ids = takeReveal(sheet.id, (id) => cards.has(id));
    if (!ids) return;
    pageLayout?.now();
    const last = ids[ids.length - 1];
    lastModule = last;
    sheetCards.choose(last);
    const part = cards.get(ids[0])?.el;
    const box = part && scroller(part);
    if (box) holdInView(box, part);
  }
  const stopRevealing = onReveal(() => revealAsked());

  /**
   * Bring `part` into view in `box` (revealAsked), and hold it at that
   * place in the box while what is around it settles: a sheet's place just
   * opened draws every passage's words a moment later, and the page is laid
   * out again, which pushed the part below the window (E298). Held for
   * REVEAL_HOLD_MS, until the reader scrolls, presses or types, or until
   * the editor goes.
   */
  function holdInView(box, part) {
    stopHolding();
    const b = box.getBoundingClientRect();
    const r = part.getBoundingClientRect();
    const top = b.top + listTop(box, 16);
    const high = Math.max(top, b.top + (Math.min(b.bottom, window.innerHeight) - b.top) / 4);
    // Where the part's top is to stay, measured from the box's top, so a
    // scroll of the page (Study's title row going to the window's top)
    // moves both together.
    const at = (r.top >= top && r.top <= high ? r.top : high) - b.top;
    const place = () => {
      if (!part.isConnected) return stopHolding();
      const off = part.getBoundingClientRect().top - (box.getBoundingClientRect().top + at);
      if (Math.abs(off) >= 1) box.scrollTop += off;
    };
    place();
    if (typeof ResizeObserver !== "function") return;
    const watch = new ResizeObserver(place);
    for (const child of box.children) watch.observe(child);
    const timer = setTimeout(stopHolding, REVEAL_HOLD_MS);
    for (const type of HANDS) addEventListener(type, stopHolding, { capture: true, passive: true });
    holding = () => {
      watch.disconnect();
      clearTimeout(timer);
      for (const type of HANDS) removeEventListener(type, stopHolding, true);
    };
  }
  let holding = null;
  function stopHolding() {
    holding?.();
    holding = null;
  }

  // ---- the list of sheets ----

  /**
   * Back to the list of sheets. `asked` is the reader's own press of the
   * row's ‹ ("All sheets"), which the host keeps as a new history entry, so
   * Back returns to the sheet; otherwise the list takes the sheet's entry.
   */
  function toList({ asked = false, ...options } = {}) {
    presentAsked = false;
    if (asked) setSheet(null, { asked: true });
    else setSheet(null);
    showList(options);
  }

  // What the list view (my-sheets.js) is handed: the editor's own pieces.
  const listHost = { store, opCtx, idSuffix, say, content, openSheet, startFrom, showList, onTour };

  async function showList({ focus = null, chooser: openChooser = false } = {}) {
    const n = ++seq;
    presentAsked = false;
    sheet = null;
    heard = null;
    draft = null;
    onSheetChange();
    lastModule = null;
    closeInsertMenu();
    closeInsertForm(false);
    sheetCards.clear();
    license = null;
    addBarView = null;
    dropPage();
    // The button just pressed is gone with the view it was in, so the list
    // names where focus goes (DK-3); "loading" holds it meanwhile.
    const loading = make("p", "desk-sheet__status", "Loading your sheets…");
    redraw(content, [loading]);
    let all = [];
    try {
      all = (await store.all()).filter((r) => r.kind === "sheet");
    } catch (err) {
      console.error("Study: couldn't read the sheets", err);
    }
    if (n !== seq || destroyed) return;
    // The reader's own templates are sheet records too (Audit 5, D #1); they
    // are listed apart, and New sheet offers them.
    const mine = sortSheets(all.filter(isOwnTemplate));
    all = all.filter((r) => !isOwnTemplate(r));
    const { list, chooser, heading: h } = mySheetsList(listHost, { sheets: all, mine });
    const target = focus ? list.querySelector(`[data-focus-key="${CSS.escape(focus)}"]`) : null;
    const moved = redraw(content, [list], { fallback: () => target ?? h, force: Boolean(focus) });
    if (focus && moved) say(moved === target || moved === h ? "Sheets" : "");
    // New sheet…: the list, with the templates open and focus on the first.
    if (openChooser && chooser.hidden) chooser.toggle();
  }

  /** Start a sheet from a built-in template; it is written with its first change (SH6-7). */
  function newSheet(template = "blank") {
    openDraft(createSheet({ template, modules: templateModules(template) }, opCtx()));
  }

  /** A choice in the template chooser: a built-in template's id, or one of the reader's own. */
  function startFrom(template) {
    ++seq; // the first view is this one, even while an own template is read
    if (typeof template === "string") newSheet(template);
    else newFromOwn(template);
  }
  me.startFrom = startFrom;
  me.showList = showList;

  /** Make a sheet from one of the reader's own templates and open it. */
  async function newFromOwn(template) {
    let s = null;
    try {
      s = sheetFromTemplate((await store.get(template.id)) ?? template, opCtx());
    } catch (err) {
      console.error("Study: couldn't make a sheet from a template", err);
      listProblem(listHost, "The sheet couldn’t be made in this browser. Try again in a moment.");
      return;
    }
    openDraft(s);
  }

  // ---- one sheet ----

  const cards = new Map(); // module id → { el, json, inst }
  // What the passage form and "From my notes…" (add-forms.js) are handed.
  const addHost = {
    store,
    ctx,
    opCtx,
    say,
    cards,
    sheet: () => sheet,
    addPassage: (fields, target) => me.addPassage(fields, target),
    change,
    insertIndex,
    focusNewPart,
  };
  // What a card's body and header controls (part-cards.js) are handed.
  const cardHost = {
    readOnly: () => readOnly,
    sheet: () => sheet,
    change,
    opCtx,
    say,
    idSuffix,
    showPassage,
  };
  // The cards themselves (sheet-cards.js), handed what a card needs from here.
  const sheetCards = createSheetCards({
    cards,
    cardHost,
    idSuffix,
    sheet: () => sheet,
    readOnly: () => readOnly,
    insertForm: () => insertForm,
    forgetForm: () => { insertForm = null; },
    worked: (id) => { lastModule = id; },
    move,
    moveTo: (id, to) => change((s) => moveModule(s, id, to, opCtx()), { announce: `Moved to ${to + 1} of ${sheet.modules.length}.` }),
    remove: removeCard,
    duplicate: duplicatePart,
    openInsertMenu,
    showConflict,
    // Parts a tab beside offers by a drag, dropped before the part `before` names (or at the end).
    putOffer: (offer, before) => me.putParts(offer, { before }),
  });
  // The sheet's row (sheet-row.js), or null while no sheet is drawn.
  let row = null;
  // Present asked for before the sheet's row was drawn (`me.present`).
  let presentAsked = false;
  let moduleList = null;
  let titleInput = null;
  let subtitleInput = null;
  let sheetView = null;
  let plannedLine = null;
  let plannedWords = null; // its words, a text node drawn again in place
  // The page (Phase 11): the copy it shows, the tabs that choose it, the page
  // itself, the desk it lies on, and the template's name in the copies bar.
  let copy = "leader";
  let copyTabs = [];
  let page = null;
  let deskEl = null;
  // The page's foot, the paper's (Q345): drawn again when the passages change.
  let pageFoot = null;
  let footKey = null;
  let footSeq = 0;
  // How the page lies on the desk, and its pages (sheet-page-layout.js).
  let pageLayout = null;
  // What the paper prints around the parts, drawn on the page with Study's
  // row (sheet-page-paper.js): the codes, the answer key, and the notice.
  let paperParts = null;
  let templateLine = null;
  // Whether a save from "Save as template" (More's last line, E208) is under way.
  let keepSaving = false;
  // The template's description above the parts (E84), kept by draw().
  let aboutBox = null;
  let aboutWords = null;
  let aboutDrawn = ""; // the description aboutWords holds
  // The sheets whose description the reader has hidden: a notebook setting
  // of this browser (the store's meta, like "last backed up"), never part
  // of the sheet, so the record format and a share are untouched.
  let aboutHidden = new Set();
  Promise.resolve(store.getMeta?.(ABOUT_HIDDEN_KEY))
    .then((ids) => {
      if (!Array.isArray(ids) || destroyed) return;
      aboutHidden = new Set([...ids.filter((id) => typeof id === "string"), ...aboutHidden]);
      drawAbout();
    })
    .catch(() => {});

  /** Show the sheet's template description, or none (templateAbout decides which sheets have one). */
  function drawAbout() {
    if (!aboutBox) return;
    const about = sheet && !shared && !aboutHidden.has(sheet.id) ? templateAbout(sheet) : null;
    aboutBox.hidden = !about;
    // Drawn again only when it changes, since draw() runs after every save
    // and replacing words ends the browser's undo step (setWords; SH-39).
    if (!about || `${about.name}
${about.about}` === aboutDrawn) return;
    aboutDrawn = `${about.name}
${about.about}`;
    const name = make("strong", "", `${about.name}.`);
    aboutWords.replaceChildren(name, ` ${about.about}`);
  }

  /** Hide the description on this sheet, here and when it is opened again. */
  function hideAbout() {
    if (!sheet) return;
    aboutHidden.add(sheet.id);
    drawAbout();
    titleInput?.focus(); // the button is gone; focus stays in the sheet
    say("Description hidden.");
    // The Sheets tour's sheet is never written (E63), so for it the description is hidden for the run alone.
    if (example && draft) return;
    const kept = [...aboutHidden].slice(-ABOUT_HIDDEN_MAX);
    Promise.resolve(store.setMeta?.(ABOUT_HIDDEN_KEY, kept)).catch(() => {});
  }

  /** Why "Save as template" can't keep the sheet shown, or null when it can. */
  function keepWhyNot() {
    if (readOnly) return "Made with a newer version of Study, so it can’t be kept as a template here.";
    // The Sheets tour's sheet is never written (E63), as a template either.
    if (example && draft) return "This is the tour’s example sheet, which is never saved, so it can’t be kept as a template.";
    // A template is a sheet without its passages, so a sheet of passages alone would make an empty one (DK6-8).
    if (!hasTemplateParts(sheet)) return "This sheet has only passages, and a template keeps everything but those. Add a part of your own first.";
    return null;
  }

  /** keepWhyNot's reason in a few words, beside Save as template in Study's More (sheet-row.js), or null. */
  function keepShortWhy() {
    if (readOnly) return "Made with a newer version of Study";
    if (example && draft) return "The tour’s example sheet";
    if (!hasTemplateParts(sheet)) return "Needs more than passages";
    return null;
  }

  /**
   * The reader's paper, chosen in Study's More (sheet-row.js): kept for every
   * sheet (a phone's shared sheet on /sheets reads it too), and the page
   * laid out again on it.
   */
  function setPaper(key) {
    const p = PAPERS[key];
    if (!p) return;
    try {
      localStorage.setItem(PAPER_KEY, key);
    } catch (_) {}
    if (!deskEl || !page) return;
    deskEl.style.setProperty("--sheet-paper-width", p.width);
    deskEl.style.setProperty("--sheet-page-height", p.height);
    deskEl.style.setProperty("--sheet-paper-margin", p.margin);
    pageLayout?.destroy();
    pageLayout = createPageLayout({ desk: deskEl, page, paper: p, margins: pageMargins() });
    pageLayout.now();
  }

  /**
   * The words the paper prints in its margins, as they are now (OS-21): the
   * sheet's name across the head and the credit line across the foot, which
   * the page draws where the paper prints them (sheet-pages.js).
   */
  function pageMargins() {
    return () => ({ head: paperHead(sheetName(sheet)), foot: PAPER_FOOT });
  }

  /**
   * Keep the sheet shown as a template of the reader's own (Audit 5, D #1;
   * `templateFromSheet`). The sheet stays open, so the undo bar says what
   * happened, with Undo. Typing still waiting is saved first, and the
   * template is made from the sheet as stored then, which another tab may
   * have changed; an unsaved new sheet is made from as shown.
   */
  async function saveAsTemplate() {
    if (!sheet || keepWhyNot()) return;
    const shown = sheet;
    keepSaving = true;
    flushAll();
    await saving;
    let current = shown;
    let t = null;
    try {
      current = (await store.get(shown.id)) ?? shown;
      t = templateFromSheet(current, opCtx());
      await store.save(t);
    } catch (err) {
      console.error("Study: couldn't keep a sheet as a template", err);
      keepSaving = false;
      // Seen beside Saved as well as heard, as a failed save is (CP-13).
      status.textContent = sheetTooBig(err)
        ? "This sheet is too big to keep as a template."
        : "The template couldn’t be saved in this browser. Try again in a moment.";
      say(status.textContent);
      return;
    }
    keepSaving = false;
    const entry = store.lastEntry();
    const text = `Saved “${sheetName(current)}” as a template. New sheet now offers it.`;
    if (entry) showUndo(text, () => undoEntry(entry));
    else say(text);
  }
  let readOnly = false;
  let license = null;
  let addBarView = null; // the add bar under the parts (add-bar.js)

  async function openSheet(id, { focusTitle = false } = {}) {
    const n = ++seq;
    let record = null;
    try {
      record = await store.get(id);
    } catch (_) {}
    if (n !== seq || destroyed) return;
    if (record?.kind !== "sheet") {
      // Gone before it was shown (an old link, Back to a sheet deleted
      // since): said, then the list, which in Study's place makes the place
      // the list's (desk-page.js's `onRecord`, Q352).
      if (!example) showNotice(GONE_SHEET);
      toList();
      return;
    }
    // Another tab editing this sheet: ask before showing the editor (S12,
    // part 4; BVJ, 2026-11-08). Cancel goes to the list, which in Study's
    // place makes the place the list's, as a sheet gone does. `askFirst`
    // false skips the question once.
    const ask = askFirst;
    askFirst = true;
    if (ask && canEdit(record) && (await editedElsewhere(id))) {
      if (n !== seq || destroyed) return;
      if (!(await askContinue(n))) {
        if (n !== seq || destroyed) return;
        toList({ focus: `open-${id}` });
        return;
      }
      if (n !== seq || destroyed) return;
      try {
        record = (await store.get(id)) ?? record; // as it stands after the wait
      } catch (_) {}
      if (n !== seq || destroyed) return;
    }
    // The question waits for an answer that may never come: an editor closed
    // or sent elsewhere meanwhile tells its host nothing (Study's places took
    // a closed sheet's report as a place to open, and two bounced).
    if (n !== seq || destroyed) return;
    setSheet(id);
    showSheet(record, { focusTitle: focusTitle || asked.has(n) });
  }

  /** The views that asked the question, whose title then takes focus from Continue. */
  const asked = new Set();

  /** "Already open in another tab" (sheet-conflict.js): true for Continue, false for Cancel. */
  function askContinue(n) {
    asked.add(n);
    dropPage();
    return askContinueView({ content, idSuffix });
  }

  /** Show a new sheet without writing it (SH6-7); `persistDraft` writes it. */
  function openDraft(s) {
    ++seq;
    showSheet(s, { focusTitle: true });
    draft = s;
  }

  /**
   * Write the new sheet shown, if it hasn't been: on its first change, before
   * another pane or /search adds to it, and before Print or Present open it in
   * a tab of their own. The write's transaction opens here, so whatever is
   * asked for after it, in any tab, reads the sheet.
   */
  function persistDraft() {
    // The Sheets tour's sheet is never written (E63).
    if (!draft || example) return;
    const d = draft;
    const n = seq;
    draft = null;
    store.save(d).then(
      () => { if (n === seq && !destroyed && sheet?.id === d.id) setSheet(d.id); },
      (err) => console.error("Study: couldn't save a new sheet", err),
    );
  }

  function showSheet(record, { focusTitle = false } = {}) {
    draft = null;
    sheet = record;
    heard = null;
    onSheetChange();
    lastModule = null;
    closeInsertMenu();
    closeInsertForm(false);
    readingDismissed = null;
    readOnly = Boolean(shared) || !canEdit(record);
    sheetCards.clear();
    buildSheet();
    draw();
    pageLayout?.now();
    if (focusTitle) titleInput?.focus();
    revealAsked();
    if (presentAsked) {
      presentAsked = false;
      row?.present({ fullscreen: false });
    }
  }

  /** The view is no longer a sheet's page. */
  function dropPage() {
    paperParts?.destroy();
    paperParts = null;
    pageLayout?.destroy();
    pageLayout = null;
    row?.destroy();
    row = null;
    el.classList.remove("desk-sheet--page");
  }

  function buildSheet() {
    paperParts?.destroy();
    paperParts = null;
    pageLayout?.destroy();
    pageLayout = null;
    row?.destroy();
    row = null;
    el.classList.add("desk-sheet--page");
    const wrap = make("div", "desk-sheet__sheet-view");
    sheetView = wrap;
    setWords(status, "");
    keepSaving = false;
    // The sheet's row (Featherboa's Phase 11c; sheet-row.js): the sheet's
    // name, then Print…, Share…, a filled Present, and More, each acting
    // where the reader is. Each saves the reader's typing, and a new sheet
    // (SH6-7), before it reads the sheet.
    row = createSheetRow({
      store,
      getSheet: () => sheet,
      getCopy: () => copy,
      readOnly: () => readOnly,
      ready: async () => {
        flushAll();
        persistDraft();
        await saving;
      },
      paper: { get: readPaper, set: setPaper },
      textSize: {
        set: (pt) => change((s) => setSheetFields(s, { textSize: pt }, opCtx()), { announce: `Text size ${pt} points.` }),
      },
      // A sheet someone shared: "Import into my notebook" (SH-37).
      shared: shared ? { answerKey: shared.answerKey, take: shared.take, why: shared.why } : null,
      // Show QR codes and Add answer key: the page draws both.
      onShowing: () => paperParts?.draw(),
      // ‹, the way back to the list (BVJ, 2026-12-08), focus going to the
      // sheet's row there. Typing still waiting for its delay is saved
      // first; a new sheet never changed stays unwritten, as leaving it any
      // other way leaves it. A sheet someone shared isn't on that list.
      back: shared
        ? null
        : () => {
            const id = sheet?.id;
            flushAll();
            toList({ asked: true, focus: id ? `open-${id}` : null });
          },
      // Save as template (E208), More's last line; a template has none,
      // and nor does a shared sheet, which is imported first.
      keep: isOwnTemplate(sheet) || shared
        ? null
        : {
            why: keepShortWhy,
            busy: () => keepSaving,
            run: () => {
              if (!keepSaving) saveAsTemplate();
            },
          },
    });
    wrap.append(row.el, copiesBar());

    if (readOnly && !shared) {
      wrap.append(make("p", "desk-sheet__status", "This sheet was made by a newer version of the LIT. Reload the page to edit it."));
    }
    if (isOwnTemplate(sheet) && !shared) {
      wrap.append(make("p", "desk-sheet__status", "This is one of your templates. New sheet starts a sheet from it, so a change here reaches the next sheet made from it."));
    }

    // A line more or less of it moves the page under it (title-field.js).
    titleInput = titleField({ onHeight: () => pageLayout?.changed() });
    titleInput.maxLength = SHEET_LIMITS.title;
    // A sheet that can't be changed here (a shared one, a newer format's)
    // prompts nobody to type (Checkpoint B).
    if (!readOnly) titleInput.placeholder = "Title";
    titleInput.setAttribute("aria-label", "Sheet title");
    subtitleInput = make("input", "desk-sheet__subtitle");
    subtitleInput.type = "text";
    subtitleInput.maxLength = SHEET_LIMITS.subtitle;
    if (!readOnly) subtitleInput.placeholder = "Subtitle, such as your group and the date";
    subtitleInput.setAttribute("aria-label", "Sheet subtitle");
    for (const [input, field] of [[titleInput, "title"], [subtitleInput, "subtitle"]]) {
      input.value = sheet[field] ?? "";
      input.disabled = readOnly;
      let timer = null;
      // Whether this field's last save landed: after one that failed, the field
      // holds the only copy of the reader's words, so leaving it keeps them.
      let lastSaved = true;
      const save = () => {
        clearTimeout(timer);
        timer = null;
        const value = input.value;
        change((s) => setSheetFields(s, { [field]: value }, opCtx())).then((ok) => { lastSaved = ok !== false; });
      };
      input.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(save, TITLE_DELAY);
      });
      // draw() leaves the field alone while it has focus, so on leaving it the
      // field shows the stored title, which another tab may have renamed
      // meanwhile; otherwise the next letter typed would put the old one back
      // (Audit 8, SH8-7). Once this tab's saves have landed, so its own
      // typing is in `sheet`.
      input.addEventListener("blur", () => {
        if (timer) save();
        else {
          saving.then(() => {
            if (lastSaved && input.isConnected && document.activeElement !== input && sheet) {
              input.value = sheet[field] ?? "";
              input.fit?.();
            }
          });
        }
      });
      input.flush = () => { if (timer) save(); };
    }
    // The leader's copy's name and the planned minutes' total (Audit 5,
    // D #2), kept by draw(): after the subtitle, on its line, as the
    // leader's paper prints them.
    plannedLine = make("span", "desk-sheet__planned");
    plannedLine.hidden = true;
    const dot = make("span", "", " · ");
    dot.setAttribute("aria-hidden", "true");
    plannedWords = document.createTextNode("");
    plannedLine.append(dot, plannedWords);
    const subtitleLine = make("div", "desk-sheet__subtitle-line");
    subtitleLine.append(subtitleInput, plannedLine);
    // What the sheet's template is for and how a session with it moves
    // (E84; BVJ, 2026-11-10), dimmed like the parts' prompts, until the
    // reader hides it on this sheet or reshapes the sheet. Never printed,
    // copied, shared or presented: it is the editor's, not the sheet's.
    aboutBox = make("div", "desk-sheet__about");
    aboutBox.setAttribute("role", "note");
    aboutBox.hidden = true;
    aboutWords = make("p", "desk-sheet__about-words");
    aboutDrawn = "";
    const hide = button(iconNode("close"), "desk-sheet__icon");
    hide.setAttribute("aria-label", "Hide this description");
    setTip(hide, "Hide this description");
    hide.addEventListener("click", hideAbout);
    aboutBox.append(aboutWords, hide);

    // The desk, and on it the page: the paper's width, height, and margins,
    // with the editor's own lines above it and the add row and the License
    // card under it.
    deskEl = make("div", "desk-sheet__desk");
    const paper = PAPERS[readPaper()];
    deskEl.style.setProperty("--sheet-paper-width", paper.width);
    deskEl.style.setProperty("--sheet-page-height", paper.height);
    deskEl.style.setProperty("--sheet-paper-margin", paper.margin);
    page = make("div", "desk-sheet__page");
    page.id = `deskSheetPage-${idSuffix}`;
    page.setAttribute("role", "tabpanel");
    page.dataset.copy = copy;
    // A tab beside offers parts by a drag (ST-46): heard first, before the
    // page's layout and a part's own editor hear the drop.
    sheetCards.wireOffers(page);
    const pageHead = make("div", "desk-sheet__page-head");
    pageHead.append(titleInput, subtitleLine);
    // The head's bar shows while focus is in it, so no part stays chosen beside it.
    pageHead.addEventListener("focusin", () => sheetCards.choose(null));
    moduleList = sheetCards.makeList();
    const gapKeys = make("span", "sr-only", "Up and down arrows move to the places between the other parts.");
    gapKeys.id = `deskSheetGapKeys-${idSuffix}`;
    pageFoot = make("div", "desk-sheet__page-foot");
    footKey = null;
    // The gaps' keys are said only where there are gaps to add in.
    page.append(pageHead, ...(readOnly ? [] : [gapKeys]), moduleList, pageFoot);
    // The page draws what the paper prints around the parts, as the row's
    // More says (Phase 11d): the codes, the answer key after the foot, and
    // over the page the "what prints" notice.
    paperParts = createPagePaper({
      foot: pageFoot,
      cards,
      getSheet: () => sheet,
      getCopy: () => copy,
      showing: () => row?.showing() ?? { codes: true, answerKey: false },
      keep: (work) => (pageLayout ? pageLayout.keep(work) : work()),
      shared: Boolean(shared),
    });
    // Over the page: "Shared with you," the "what prints" notice, the answer
    // key's line (the sheet's Text size is More's, sheet-row.js), and the
    // template's description.
    deskEl.append(...(shared ? [sharedNotice()] : []), paperParts.notice, row.keyNote, aboutBox, page);
    // A press on the desk or the page outside every part chooses none.
    deskEl.addEventListener("pointerdown", (e) => {
      if (!e.target.closest?.(".desk-sheet__module")) sheetCards.choose(null);
    });
    wrap.append(deskEl);
    if (!readOnly) {
      addBarView = createAddBar({ addPart, addHost, idSuffix });
      deskEl.append(addBarView.el);
    }
    // A shared sheet's commercial check is the sharer's.
    license = shared
      ? null
      : createLicenseCard({
          getSheet: () => sheet,
          readOnly,
          idPrefix: `deskSheet-${idSuffix}`,
          setCommercial: (on) =>
            change((s) => setSheetFields(s, { commercial: on }, opCtx()), {
              announce: on ? "Marked as a commercial project; the commercial check is on." : "No longer marked as a commercial project.",
            }),
        });
    if (license) deskEl.append(license.el);
    content.replaceChildren(wrap);
    showCopy(copy);
    pageLayout = createPageLayout({ desk: deskEl, page, paper, margins: pageMargins() });
  }

  /**
   * "Shared with you" on the desk above the page (Phase 11d), in the look of
   * the template's description (E86), since it is the app's message and not
   * the sheet's words: whose copy it is, and that it is the reader's only once
   * imported, as /sheets' banner says.
   */
  function sharedNotice() {
    const box = make("div", "desk-sheet__about desk-sheet__shared");
    box.setAttribute("role", "note");
    const words = make("p", "desk-sheet__about-words");
    const lead = shared.scope === "participant"
      ? `This is the participant’s copy of a sheet${shared.answerKey ? ", with its answer key" : ""}. It isn’t in your Notebook until you import it.`
      : "This sheet isn’t in your Notebook until you import it.";
    words.append(make("strong", "", "Shared with you."), ` ${lead}${shared.why ? ` ${shared.why}` : ""}`);
    box.append(words);
    return box;
  }

  /**
   * The copies bar under the sheet's row (Phase 11): a tab for each copy the
   * page shows, and at its right end the sheet's template and the saved line.
   * The kit's tabs: one Tab stop, the arrows, Home, and End choose. A
   * participant share shows the participant's copy alone, as it holds no more.
   */
  function copiesBar() {
    const bar = make("div", "desk-sheet__copies");
    const tabs = make("div", "kit-tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Which copy the page shows");
    const shown = shared?.scope === "participant" ? PAGE_COPIES.filter((c) => c.key === "participant") : PAGE_COPIES;
    copyTabs = shown.map(({ key, name }) => {
      const tab = make("button", "kit-tab desk-sheet__copy-tab", name);
      tab.type = "button";
      tab.id = `deskSheetCopy-${key}-${idSuffix}`;
      tab.dataset.copy = key;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", `deskSheetPage-${idSuffix}`);
      tab.addEventListener("click", () => showCopy(key));
      return tab;
    });
    tabs.addEventListener("keydown", (e) => {
      const at = copyTabs.indexOf(document.activeElement);
      if (at < 0) return;
      const last = copyTabs.length - 1;
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = copyTabs[(to + copyTabs.length) % copyTabs.length];
      showCopy(next.dataset.copy);
      next.focus();
    });
    tabs.append(...copyTabs);
    const end = make("p", "desk-sheet__copies-end");
    templateLine = make("span", "desk-sheet__template");
    end.append(templateLine, status);
    bar.append(tabs, end);
    return bar;
  }

  /** Show one copy on the page: the participant's leaves out Leader only parts, answers, and the leader's line. */
  function showCopy(key) {
    copy = PAGE_COPIES.some((c) => c.key === key) ? key : "leader";
    if (page) {
      page.dataset.copy = copy;
      page.setAttribute("aria-labelledby", `deskSheetCopy-${copy}-${idSuffix}`);
    }
    for (const tab of copyTabs) {
      const on = tab.dataset.copy === copy;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    }
    drawPlanned();
    row?.draw(); // what Print… prints, and the answer key's line, follow the copy
    paperParts?.copyChanged(); // the notice is the participant's copy's
  }

  /**
   * The leader's copy's words after the subtitle, as the leader's paper
   * prints them on the subtitle's line: the copy's name and the minutes
   * planned (Audit 5, D #2). The participant's copy has none.
   */
  function drawPlanned() {
    if (!plannedLine || !sheet) return;
    const total = plannedTotal(sheet);
    plannedLine.hidden = copy !== "leader";
    // Changed in place, never replaced, since it is drawn on every save (setWords).
    const words = ["Leader’s copy", total ? `Planned ${total} min` : ""].filter(Boolean).join(" · ");
    if (plannedWords.data !== words) plannedWords.data = words;
  }

  /**
   * The page ends as each copy's paper does (Q345): the LIT's notice, the
   * address of each chapter the copy quotes, and the day its text is from
   * (sheetFoot, the paper's). Drawn again only when the passages change, and
   * for each copy apart only where the two differ.
   */
  async function drawFoot() {
    if (!pageFoot || !sheet) return;
    const s = sheet;
    const passages = s.modules.filter((m) => m?.type === "passage");
    const key = JSON.stringify(passages.map((m) => [m.bookKey, m.chapter, m.verse, m.endVerse, m.leaderOnly === true]));
    if (key === footKey) return;
    footKey = key;
    const n = ++footSeq;
    const box = pageFoot;
    const views = new Map(await Promise.all(passages.map(async (m) => [m.id, await readPassage(m)])));
    if (n !== footSeq || destroyed || box !== pageFoot) return;
    const [leader, theirs] = ["leader", "participant"].map((c) => {
      const modules = modulesForCopy(s, c);
      return sheetFoot(chapterCodes(modules), modules.filter((m) => m.type === "passage").map((m) => views.get(m.id)));
    });
    if (leader.outerHTML === theirs.outerHTML) {
      box.replaceChildren(leader);
      return;
    }
    leader.dataset.forCopy = "leader";
    theirs.dataset.forCopy = "participant";
    box.replaceChildren(leader, theirs);
  }

  /** The built-in template a sheet was started from, by name, or "" (Blank canvas and the reader's own say nothing). */
  function templateName(s) {
    const t = s?.template && s.template !== "blank" ? TEMPLATES.find((x) => x.id === s.template) : null;
    return t?.name ?? "";
  }

  /**
   * Bring the page in line with `sheet`, keeping every card that hasn't
   * changed (sheet-cards.js). `from` is where a change being drawn was made,
   * for the line on a part typed in meanwhile: "pane" for another Sheets pane
   * in this tab, else another tab.
   */
  function draw(from = "tab") {
    if (!sheet || !moduleList) return;
    closeInsertMenu(); // its pill is about to be redrawn or gone (DK6-2)
    if (titleInput && document.activeElement !== titleInput) {
      titleInput.value = sheet.title ?? "";
      titleInput.fit();
    }
    if (subtitleInput && document.activeElement !== subtitleInput) subtitleInput.value = sheet.subtitle ?? "";
    // The sheet's Text size is set in More, where no change is heard,
    // so the page is told (below), and only when it changed: this draws after
    // every save, and a layout ends the browser's undo step (SH-39).
    const scale = String(sheetTextScale(sheet));
    const rescaled = Boolean(sheetView) && sheetView.style.getPropertyValue("--sheet-text-scale") !== scale;
    if (rescaled) sheetView.style.setProperty("--sheet-text-scale", scale);
    drawPlanned();
    if (templateLine) setWords(templateLine, templateName(sheet));
    drawAbout();
    // The row's name and its menus' state, in place (setWords; SH-39).
    row?.draw();
    sheetCards.draw(from);
    // A template's reading part acts as if "Passage…" were already pressed
    // on it (BVJ, 2026-11-08): while the sheet has no passage, the passage
    // form is open under it, without taking focus or scrolling. It stays once
    // the first passage is added, for the next, as the pill's form does, and
    // × or Escape closes it until the sheet is opened again.
    if (!readOnly && !insertForm) {
      const reading = readingPart(sheet);
      const card = reading && readingDismissed !== reading.id ? cards.get(reading.id) : null;
      if (card) openInlinePassage(reading, headingOf(reading) ?? card.name, { focus: false, scroll: false, auto: true });
    }
    license?.sheetChanged();
    addBarView?.sheetChanged(sheet);
    drawFoot();
    paperParts?.draw();
    pageLayout?.retitle(); // the running head's words, in place
    if (rescaled) pageLayout?.changed();
  }

  /** The line on a part another tab changed under the reader's typing (sheet-conflict.js). */
  function showConflict(card, m, from) {
    showConflictLine(card, m, from, { idSuffix, label: headingOf(m) ?? card.name, change, opCtx, say });
  }

  function flushAll() {
    titleInput?.flush?.();
    subtitleInput?.flush?.();
    for (const card of cards.values()) card.inst?.flush?.();
  }

  /**
   * The page is closing (BA72). The saves under way read the sheet before
   * they write, and a closing page never gets that read back, so they would
   * die with it, as would typing still waiting for its delay. So what hasn't
   * landed is applied to this pane's copy and written at once (`writeNow`),
   * without the read. Not for a page going into the back-forward cache
   * (`persisted`), which keeps running its saves when it comes back.
   *
   * The copy is the newest this tab has heard of (`heard`, DI8-4): the one
   * another tab's message carried, or one read since, so a part another tab
   * saved while this tab's own saves were landing is kept. A change another
   * tab saved in the instant before this one closes, whose message hasn't
   * arrived, can still be written over: only a read would find it, and a
   * closing page gets none back.
   */
  function onPagehide(e) {
    flushAll();
    if (e.persisted || destroyed || readOnly || !sheet || !pending.size) return;
    let next = newerSheet(sheet, heard?.id === sheet.id ? heard : null);
    let plan = null;
    for (const asked of pending) {
      if (asked.id !== sheet.id) continue;
      const p = planSheetChange(next, asked.op);
      if (!p.changed) continue;
      next = p.sheet;
      plan = p;
    }
    if (!plan) return;
    try {
      store.writeNow(plan);
    } catch (err) {
      console.error("Study: the sheet couldn’t be saved as the page closed", err);
    }
  }

  function move(id, by, from) {
    const at = sheet.modules.findIndex((x) => x.id === id);
    if (at < 0) return;
    const to = at + by;
    if (to < 0 || to >= sheet.modules.length) return;
    change((s) => moveModule(s, id, to, opCtx()), {
      announce: `Moved to ${to + 1} of ${sheet.modules.length}.`,
      after: () => (from.isConnected && !from.disabled ? from : nearestUsable(from) ?? cards.get(id)?.el.querySelector("button:not(:disabled)"))?.focus(),
    });
  }

  /**
   * A press that reached the sheet's top or bottom leaves its button
   * unavailable, so focus goes to the nearest of the part's moves still
   * usable, the ones before it first: from ⤓, ↑ (E291).
   */
  function nearestUsable(from) {
    const all = [...(from.closest(".desk-sheet__card-moves")?.querySelectorAll("button") ?? [])];
    const at = all.indexOf(from);
    if (at < 0) return null;
    return [...all.slice(0, at).reverse(), ...all.slice(at + 1)].find((b) => !b.disabled) ?? null;
  }

  function removeCard(id, name) {
    const at = sheet.modules.findIndex((x) => x.id === id);
    change((s) => removeModule(s, id, opCtx()), {
      after: () => {
        // The tour's sheet was changed in memory, so the last entry is another change's.
        const entry = example && draft ? null : store.lastEntry();
        if (entry) showUndo(`${name} removed from the sheet.`, () => undoEntry(entry));
        const next = sheet.modules[Math.min(at, sheet.modules.length - 1)];
        // With the last part gone, the line saying the sheet is empty takes
        // focus (XA8-10); the list itself can't.
        (next ? cards.get(next.id)?.el.querySelector("button:not(:disabled)") : moduleList?.parentNode?.querySelector(".desk-sheet__none"))?.focus?.();
      },
    });
  }

  /**
   * Duplicate (E310): the part `id` copied right after it, in one change,
   * so one Ctrl+Z, or the undo bar's Undo, takes the copy back. The copy is
   * chosen and brought into view, and focus goes to its own Duplicate, as a
   * move keeps focus on the button pressed, so a second press makes a third.
   * On a full sheet nothing is written and the reason is shown and said, as
   * a refused change's is.
   */
  function duplicatePart(id, called) {
    if (!sheet) return;
    const why = duplicateWhy(sheet.modules.length);
    if (why) {
      setWords(status, why);
      say(why);
      return;
    }
    const m = sheet.modules.find((x) => x.id === id);
    if (!m) return;
    const kind = TYPE_NAMES[m.type] ?? "part";
    const done = `A copy of ${called && called !== kind ? called : `the ${kind.toLowerCase()}`} added after it.`;
    const copyId = newId();
    change((s) => duplicateModule(s, id, opCtx(), { id: copyId }), {
      after: () => {
        // The tour's sheet was changed in memory, so the last entry is another change's.
        const entry = example && draft ? null : store.lastEntry();
        if (entry) showUndo(done, () => undoEntry(entry));
        else say(done);
        lastModule = copyId;
        sheetCards.choose(copyId);
        const c = cards.get(copyId);
        c?.el.scrollIntoView({ block: "nearest" });
        c?.el.querySelector(".desk-sheet__card-moves [data-duplicate]")?.focus();
      },
    });
  }

  // ---- adding ----

  /**
   * Adds a part of `type`: after the part `after` (a card's "+" menu; BVJ,
   * 2026-11-08), else after the part last worked in, else at the end. The
   * new part takes focus: a space's lines field, a page break's first Move
   * button (SH5-10), otherwise its text.
   */
  function addPart(type, after = null, called = null) {
    const mod = makeModule(type);
    const where = (s) => {
      const i = after ? s.modules.findIndex((x) => x.id === after) : -1;
      return i >= 0 ? i + 1 : insertIndex(s);
    };
    const afterName = after ? called ?? cards.get(after)?.name : null;
    const atEnd = !sheet || where(sheet) >= sheet.modules.length;
    change((s) => addModule(s, mod, where(s), opCtx()), {
      announce: `${TYPE_NAMES[type]} added${afterName ? ` after ${afterName}` : atEnd ? " at the end" : " after the part you were working in"}.`,
      after: () => {
        const c = cards.get(mod.id);
        c?.el.scrollIntoView({ block: "nearest" });
        if (type === "space") c?.el.querySelector(".desk-sheet__lines input")?.focus();
        else if (type === "pageBreak") c?.el.querySelector(".desk-sheet__card-moves .desk-sheet__icon[aria-label^=\"Move\"]:not(:disabled)")?.focus();
        else focusNewPart(c);
      },
    });
  }

  /**
   * Where a part just added takes focus (SH6-1): its text when it has an
   * editor, else its first Move button. Never "the first input", which is the
   * minutes box every header carries. (`inst.focus()` returns nothing, so a
   * `??` chain after it would always run the fallback too.)
   */
  function focusNewPart(c) {
    if (!c) return;
    if (c.inst?.focus) c.inst.focus();
    else (c.el.querySelector(".desk-sheet__card-moves .desk-sheet__icon[aria-label^=\"Move\"]:not(:disabled)") ?? c.el.querySelector("[contenteditable], button"))?.focus();
  }

  /**
   * The gap pill's menu (insert-menu.js): each part goes right after this
   * card, and "Passage…" opens the passage form under it
   * (`openInlinePassage`), since a passage needs a reference typed.
   */
  function openInsertMenu(button, m, name) {
    insertMenu = openInsertMenuAt({
      button,
      id: `deskSheetInsert-${idSuffix}-${m.id}`,
      name,
      hasTerms: !!sheet?.modules.some((x) => x?.type === "keyTerms"),
      onPick: (type) => (type === "passage" ? openInlinePassage(m, name) : addPart(type, m.id, name)),
      onClose: (close) => { if (insertMenu?.close === close) insertMenu = null; },
    });
  }

  /**
   * "Passage…" from the gap's "Add" pill (BVJ, 2026-11-08): the passage form
   * opens under that card, not in the add bar at the sheet's end, so the
   * leader isn't sent to the bottom to type a reference that lands in the
   * middle. Each passage it adds goes right after the card, then after the
   * one just added, so several land in order. One such form at a time; its ×
   * or Escape closes it and returns focus to the card's pill, and a press
   * anywhere outside it closes it where focus is (E289; BVJ, 2026-12-08).
   */
  function openInlinePassage(m, name, { focus = true, scroll = true, auto = false } = {}) {
    closeInsertForm(false);
    const card = cards.get(m.id)?.el;
    if (!card) {
      say(`That part is gone, so there is nowhere to add a passage after ${name}.`);
      return;
    }
    const el = make("div", "desk-sheet__insert-form");
    const head = make("div", "desk-sheet__insert-head");
    const title = make("p", "desk-sheet__insert-title", `Add passage after ${name}`);
    title.id = `deskSheetInsertTitle-${idSuffix}-${m.id}`;
    const close = button(iconNode("close"), "desk-sheet__icon");
    close.setAttribute("aria-label", "Close");
    close.addEventListener("click", () => closeInsertForm(true));
    head.append(title, close);
    const form = make("div", "desk-sheet__passage-form");
    form.setAttribute("role", "group");
    form.setAttribute("aria-labelledby", title.id);
    el.append(head, form);
    el.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      closeInsertForm(true);
    });
    insertForm = { after: m.id, target: { after: m.id }, el, auto };
    const zone = card.querySelector(":scope > .desk-sheet__after");
    if (zone) zone.before(el);
    else card.append(el);
    openPassageForm(addHost, form, insertForm.target, { focus });
    if (scroll) el.scrollIntoView({ block: "nearest" });
  }

  function closeInsertForm(refocus, { dismiss = refocus } = {}) {
    if (!insertForm) return;
    const { after, el, auto } = insertForm;
    if (auto && dismiss) readingDismissed = after;
    insertForm = null;
    el.remove();
    if (refocus) cards.get(after)?.el.querySelector(".desk-sheet__after-btn")?.focus();
  }

  // ---- changes made elsewhere ----

  const unsubscribe = store.subscribe((ids, origin, _kinds, sheets) => {
    if (!sheet || !ids?.includes?.(sheet.id)) return;
    // The other tab's message carries the sheet it saved (DI8-4): known here
    // at once, for a close that comes before the read below lands.
    const saved = origin === "other-tab" && !draft ? sheets?.find?.((r) => r.id === sheet.id) : null;
    if (saved) heard = newerSheet(heard, saved);
    refresh(origin);
  });
  // Another tab opening this sheet asks whether one is editing it (S12, part 4).
  const stopCounting = addEditor(() => (sheet && !draft && !shared ? sheet.id : null));
  const onVisible = () => {
    // Hidden comes first when a tab closes; this starts the saves, and
    // onPagehide makes sure of them (BA72).
    if (document.visibilityState === "visible") refresh();
    else flushAll();
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("pageshow", onVisible);
  // A press outside the passage form closes it (E289; BVJ, 2026-12-08: "A
  // click outside the passage picker for the Add passage part should close
  // the panel"), the reading part's too, which then stays closed as its ×
  // leaves it. A press on a tour's card leaves it, since a step may show it.
  const onOutside = (e) => {
    if (!insertForm || !(e.target instanceof Node) || insertForm.el.contains(e.target)) return;
    if (e.target instanceof Element && e.target.closest(".desk-tour")) return;
    closeInsertForm(false, { dismiss: true });
  };
  document.addEventListener("pointerdown", onOutside, true);
  window.addEventListener("pagehide", onPagehide);

  // The first view, a tick later. A request that came first keeps the screen:
  // a `newSheet` in the same tick as the pane's building has a
  // showList({ chooser: true }) this would otherwise supersede, leaving the
  // list with its templates shut (E59, 2026-11-08).
  queueMicrotask(() => {
    if (seq) return;
    const id = getSheet();
    if (id) openSheet(id);
    else toList();
  });

  // A sheet the host puts in this pane once it is open (E117: the Search
  // tab's "New sheet of N verses" in Study). `getSheet()` is read only for
  // the first view above, so a pane already showing the list, or another
  // sheet, is told; typing still waiting for its delay is saved first.
  me.show = async (id) => {
    if (destroyed || !id || sheet?.id === id) return;
    if (sheet) {
      flushAll();
      await saving;
      if (destroyed) return;
    }
    openSheet(id);
  };

  // Present on arrival (`?sheet=<id>&present`, and /sheets' old
  // `&view=present`, which forwards there; Featherboa's Phase 11d): the
  // row's Present, without full screen, which a browser grants only on a
  // click. Asked before the sheet is drawn, it waits for the sheet's row,
  // once; the list, or a sheet that never opens, drops it.
  me.present = () => {
    if (destroyed || shared) return;
    if (row && sheet && !draft) row.present({ fullscreen: false });
    else presentAsked = true;
  };

  /**
   * A sheet someone shared (Phase 11d; SH-42; shared-sheet.js): `record` is
   * the share's sheet as openShare made it, in no notebook; `scope` and
   * `answerKey` are the share's (E122); `take` imports it and rejects when
   * that fails; `why` says why it can't be imported here (no notebook), or
   * is null. Shown at once, so the editor's first view never runs.
   */
  me.showShared = (record, { scope = "leader", answerKey = false, take = null, why = null } = {}) => {
    if (destroyed || record?.kind !== "sheet") return;
    ++seq;
    shared = {
      scope: scope === "participant" ? "participant" : "leader",
      answerKey: answerKey === true,
      take: take ?? (() => Promise.reject(new Error("no notebook"))),
      why: why ?? null,
    };
    copy = shared.scope;
    showSheet(record);
  };

  // "New sheet…": back to the list, with the templates open and focus on the
  // first.
  me.newSheet = async () => {
    if (destroyed) return;
    if (sheet) {
      flushAll();
      await saving;
      if (destroyed) return;
      setSheet(null);
      showList({ chooser: true });
      return;
    }
    const chooser = content.querySelector(".desk-sheet__templates");
    if (!chooser) showList({ chooser: true }); // the list is still loading
    else if (chooser.hidden) chooser.toggle();
    else chooser.querySelector("button")?.focus();
  };

  /**
   * The Sheets tour's example mode (E63; sheets/sheet-tour.js). While it is
   * on, a change to a new sheet not yet written is made in memory
   * (`changeInMemory`) and that sheet is never written: not by its first
   * change, and not by the sheet's row's commands or an add from another
   * pane, whose `persistDraft` does nothing. A sheet the reader opens from
   * the list meanwhile is theirs and saves as usual. Typing still waiting for
   * its delay is saved first, since it is the reader's. The tour never turns
   * it off: it ends by destroying the editor, whose unwritten sheet goes
   * with it.
   */
  me.setExample = (on) => {
    if (on && !example) flushAll();
    example = Boolean(on);
  };

  /** Whether the sheet shown is a new one not yet written (the tour's, while it runs). */
  me.unwritten = () => Boolean(sheet && draft && draft.id === sheet.id);

  /**
   * Choose a part of the sheet shown by its id, as a press on it does, so
   * its controls line shows (the Sheets tour's parts step); null chooses
   * none. False when the sheet has no such part.
   */
  me.choosePart = (id) => {
    if (id == null) {
      sheetCards.choose(null);
      return true;
    }
    if (!cards.has(id)) return false;
    lastModule = id;
    sheetCards.choose(id);
    return true;
  };

  return {
    el,
    ...me,
    destroy() {
      flushAll();
      closeInsertMenu();
      destroyed = true;
      seq++;
      unsubscribe();
      stopRevealing();
      stopHolding();
      stopCounting();
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("pointerdown", onOutside, true);
      window.removeEventListener("pageshow", onVisible);
      window.removeEventListener("pagehide", onPagehide);
      sheetCards.clear();
      paperParts?.destroy();
      paperParts = null;
      pageLayout?.destroy();
      pageLayout = null;
      row?.destroy();
      row = null;
    },
  };
}
