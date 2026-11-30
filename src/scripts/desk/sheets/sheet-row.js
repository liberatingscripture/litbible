// src/scripts/desk/sheets/sheet-row.js
//
// A sheet's row in Study (Featherboa's Phase 11c; SITE-FEATHERBOA.md, "Study
// and its places" and "Commands"; HD-21, SH-24, SH-25, ST-58): the sheet's
// name, then at the row's right end the three commands that stay in view,
// Print…, Share…, and a filled Present, and More (⋯) with the rest. They act
// where the reader is, as /sheets' toolbar does, with no tab of their own:
//
// - **Print…** prints the copy the page shows, on the reader's paper: the
//   copy drawn as /sheets draws it (renderCopy) into a container of its own,
//   `.sheet-copy-print`, for that one print, through print-look.js's
//   `printLook("sheet")`, so one desk print runs at a time and the container
//   and its @page rule always go again (sheet-copy.css, "Printed from
//   Study"). Its faces are waited for, as Study's other prints wait for theirs.
// - **Share…** is /sheets' Share dialog (sheet-share-dialog.js).
// - **Present** is present mode (sheet-present.js), over Study.
// - **More** holds Copy, Save as ▸ (the documents and the slides), Show QR
//   codes, Add answer key (on the participant's copy only, and never
//   remembered, E102), the paper (Letter or A4), the sheet's Text size ▸
//   (E101), "Import a sheet file" (SH-25, Phase 11d; sheet-file.js, which
//   opens a file someone sent as their link would open), and Save as template
//   (E208). A switch or a choice keeps it open; an action closes it first.
// - **A sheet someone shared** (Phase 11d; SH-37, SH-42; shared-sheet.js):
//   `shared` puts "Import into my notebook" where Share… and Present stand,
//   as the row's one filled button, and More leaves out what changes the
//   sheet or is the reader's own to add: Add answer key (a participant share
//   brings its key or not, E122), the Text size, and Save as template, and
//   "Import a sheet file," beside the row's own Import. No command asks the
//   commercial check, which is about the sharer's project, as on /sheets.
//
// Every command that sends the sheet out asks the commercial check first
// (commercial-confirm.js, E94), then waits for the reader's typing to be
// saved (`ready`, the editor's), as /sheets' commands do. What it says goes
// to the undo bar's notice (`showNotice`), seen and heard. The heavy parts
// (the copy, the files, present mode, the dialog, the copy's stylesheets,
// the menu) come by import() when first used, and start coming when the
// pointer or focus reaches the row, so the editor's own chunk stays light
// (test/desk-sheet-row-dom.test.js). Show QR codes and Add answer key change
// what Print…, Copy, and Save as make, and the page draws both as the paper
// does (Phase 11d): the editor reads them from `showing` and hears each
// change through `onShowing` (src/scripts/desk/sheets/CLAUDE.md, "The
// sheet's row").

import { iconNode } from "../../../lib/icons.mjs";
import { COPY_NAMES, PAPERS, modulesForCopy, pageRule, paperHead } from "../../../lib/desk-sheet-copy.mjs";
import { SHEET_TEXT_SIZE, SHEET_TEXT_SIZES, sheetTextSize } from "../../../lib/desk-sheet-format.mjs";
import { sheetName } from "../../../lib/desk-sheet-passages.mjs";
import { commercialCounts } from "./sheet-lit.js";
import { createCommercialGate } from "./commercial-confirm.js";
import { printLook, printing } from "../print-look.js";
import { showNotice } from "../undo-bar.js";
import { describe, make, setWords } from "../dom.js";
import { setTip } from "../../tip.js";
import { canImportFile, IMPORT_LABEL, importSheetFile } from "./sheet-file.js";

/** What the row loads when first used: each a dynamic import, so none is in the editor's chunk. */
const load = {
  style: () => import("./sheet-copy-style.js"),
  copy: () => import("./sheet-copy.js"),
  word: () => import("./sheet-word.js"),
  save: () => import("./sheet-save.js"),
  doc: () => import("../../../lib/desk-sheet-doc.mjs"),
  slides: () => import("./sheet-slides.js"),
  present: () => import("./sheet-present.js"),
  share: () => import("./sheet-share-dialog.js"),
  menu: () => import("../study-tabs.js"),
};

/** How long a print waits for its faces before printing in what it has. */
const FONT_PATIENCE_MS = 2500;

/**
 * Load the faces the paper prints in, for the words it holds: the screen may
 * not have drawn the italic, the bold, or Fraunces's heading yet, and a print
 * started before they arrive comes out in a stand-in (src/scripts/CLAUDE.md,
 * "Printing and handouts"). The copy's own layout asks for the rest (a
 * sheet's named fonts, Greek and Hebrew), which `document.fonts.ready` waits for.
 */
async function paperFonts(text) {
  if (!document.fonts?.load) return;
  const sample = text.slice(0, 30000);
  const loads = [
    '12pt "Source Sans 3 Variable"',
    'italic 12pt "Source Sans 3 Variable"',
    'bold 12pt "Source Sans 3 Variable"',
    'bold 12pt "Fraunces Variable"',
  ].map((font) => document.fonts.load(font, sample).catch(() => []));
  const patience = new Promise((resolve) => setTimeout(resolve, FONT_PATIENCE_MS));
  await Promise.race([Promise.all(loads).then(() => document.fonts.ready), patience]);
}

/** A kit button with its words. */
function kitButton(label, level) {
  const b = make("button", `kit-btn kit-btn--${level}`, label);
  b.type = "button";
  return b;
}

/**
 * @param {{ store: object, getSheet: () => object | null,
 *   getCopy: () => "leader" | "participant", readOnly: () => boolean,
 *   ready: () => Promise<void>,
 *   paper: { get: () => string, set: (key: string) => void },
 *   textSize: { set: (pt: number) => unknown },
 *   keep?: { why: () => string | null, busy: () => boolean, run: () => void } | null,
 *   shared?: { answerKey: boolean, take: () => Promise<void>, why?: string | null } | null,
 *   onShowing?: () => void }} options
 *   `getSheet` and `getCopy` are the sheet and the copy the page shows;
 *   `ready` saves the reader's typing and a new sheet first; `paper` is the
 *   reader's paper (the editor lays the page out again when it changes);
 *   `textSize.set` changes the sheet's Text size; `keep` is Save as template
 *   (its short reason when it can't, whether a save is under way, and the
 *   save), or null on a template. `shared` is a sheet someone shared: whether
 *   its participant's copy brings the answer key, the import (which rejects
 *   when it fails), and `why` it can't be imported here, or null.
 *   `onShowing` hears that Show QR codes or Add answer key changed.
 * @returns {{ el: HTMLElement, keyNote: HTMLElement, draw: () => void,
 *   showing: () => { codes: boolean, answerKey: boolean },
 *   present: (options?: { fullscreen?: boolean }) => Promise<void>, destroy: () => void }}
 *   `keyNote` is the line that says where the answer key prints, for the
 *   editor to put above the page; `draw` brings the row in line with the
 *   sheet and the copy shown; `present` is Present's press, which the
 *   editor makes on arrival (`&present`) without full screen. `showing` is
 *   what the paper carries beyond the parts: the codes, and whether the
 *   answer key is on for the participant's copy (the reader's box, or the
 *   key a participant share brought), whichever copy the page shows.
 */
export function createSheetRow({ store, getSheet, getCopy, readOnly, ready, paper, textSize, keep = null, shared = null, onShowing = () => {} }) {
  const el = make("div", "desk-sheet__top desk-sheet__row");
  const name = make("h2", "desk-sheet__name");
  const end = make("span", "desk-sheet__top-end");
  const printBtn = kitButton("Print…", "plain");
  const shareBtn = kitButton("Share…", "plain");
  shareBtn.setAttribute("aria-haspopup", "dialog");
  const presentBtn = kitButton("Present", "filled");
  // A shared sheet's one filled button (SH-37): it is the reader's to change
  // only once it is in their notebook.
  const takeBtn = shared ? kitButton("Import into my notebook", "filled") : null;
  const more = make("button", "kit-icon desk-sheet__more");
  more.type = "button";
  more.setAttribute("aria-label", "More");
  more.setAttribute("aria-haspopup", "menu");
  more.setAttribute("aria-expanded", "false");
  more.append(iconNode("more"));
  setTip(more, "More");
  const printHint = describe(printBtn, "");
  if (shared) {
    // Where the browser keeps no notebook, the button says why it can't import.
    const takeHint = describe(takeBtn, shared.why ?? "Copies this sheet into your notebook, where you can change it.");
    if (shared.why) takeBtn.setAttribute("aria-disabled", "true");
    end.append(printBtn, takeBtn, more);
    el.append(name, end, printHint, takeHint);
  } else {
    const shareHint = describe(shareBtn, "Sends this sheet to someone as a link or a file.");
    const presentHint = describe(presentBtn, "Shows this sheet to a room, full screen, one part at a time.");
    end.append(printBtn, shareBtn, presentBtn, more);
    el.append(name, end, printHint, shareHint, presentHint);
  }

  // While the group's answer key is on for the participant's copy, a quiet
  // line says where it prints (E102), since a leader who prints and staples
  // hands it out; the editor puts it above the page. A shared sheet's key came
  // with the link (E122), so its reader is told only where it prints.
  const keyNote = make("p", "desk-sheet__key-note", shared ? "The answer key prints as the last page." : "The answer key prints as the last page. Hold it back if you want the group to fill in the blanks first.");
  keyNote.hidden = true;

  let codes = true;
  // The group's answer key starts off for every sheet shown and is never
  // remembered, so it never rides along on the next handout (E102).
  let answerKey = false;
  let presenting = false;
  let sharing = false;
  let chosenSize = null; // a Text size picked whose save hasn't landed
  let destroyed = false;

  // A shared sheet's key is the sharer's choice (E122), never the reader's.
  const keyOn = () => (shared ? shared.answerKey === true : answerKey) && getCopy() === "participant";
  const shownSize = () => chosenSize ?? sheetTextSize(getSheet());

  // A sheet marked commercial asks before it leaves, and never blocks (E94).
  // A shared sheet is not the reader's project, so it asks nothing.
  const gate = shared ? null : createCommercialGate({ getSheet, counts: commercialCounts });
  const cleared = (opener, verb) => (gate ? gate.ask(opener, verb) : Promise.resolve(true));

  // The copy's and present mode's stylesheets (sheet-copy-style.js), added
  // to Study's page once, before anything of theirs is drawn.
  const styled = () => load.style().then((m) => m.addCopyStyle());

  let warmed = false;
  /** Start loading what a command needs, and counting a commercial sheet, as the reader reaches for one. */
  function warm() {
    if (warmed) return;
    warmed = true;
    const parts = shared ? [load.style, load.copy, load.word, load.save, load.doc, load.menu] : [load.style, load.copy, load.word, load.save, load.doc, load.present, load.share, load.menu];
    for (const part of parts) part().catch(() => {});
    gate?.refresh();
  }
  for (const b of shared ? [printBtn, takeBtn, more] : [printBtn, shareBtn, presentBtn, more]) {
    b.addEventListener("pointerenter", warm);
    b.addEventListener("focus", warm);
  }

  // ---- Print… ----

  /** Print the copy shown, as the paper prints it, through printLook. */
  async function printCopy() {
    if (printing() || destroyed) return;
    let failed = false;
    try {
      await ready();
      await styled();
      const { renderCopy } = await load.copy();
      const sheet = getSheet();
      if (!sheet || destroyed) return;
      const copy = getCopy();
      const key = paper.get();
      const p = PAPERS[key] ?? PAPERS.letter;
      const withKey = keyOn();
      await printLook("sheet", {
        what: "printing a sheet",
        build: async () => {
          try {
            const article = await renderCopy(sheet, { copy, codes, answerKey: withKey });
            const box = make("div", "sheet-copy-print");
            box.setAttribute("aria-hidden", "true");
            box.style.setProperty("--sheet-paper-width", p.width);
            box.style.setProperty("--sheet-paper-margin", p.margin);
            box.append(article);
            document.body.append(box);
            // The paper's size, margins, page numbers, and running head and
            // foot (OS-21), last in the head, so they win over print.css's
            // @page for this one print.
            const page = make("style");
            page.setAttribute("data-sheet-print-page", "");
            page.textContent = pageRule(key, { head: paperHead(sheetName(sheet)) });
            document.head.append(page);
            return {
              box,
              undo() {
                box.remove();
                page.remove();
              },
            };
          } catch (err) {
            failed = true;
            throw err;
          }
        },
        // The container shows (off screen) once the look is on: laid out
        // then, so the faces it prints in start loading before the wait.
        ready: async (built) => {
          void built?.box.offsetHeight;
          await paperFonts(built?.box.textContent ?? "");
        },
      });
    } catch (err) {
      failed = true;
      console.error("Study: couldn't print the sheet", err);
    }
    if (failed && !destroyed) showNotice("The sheet couldn’t be printed. Try again in a moment.");
  }

  printBtn.addEventListener("click", async () => {
    if (printing()) return;
    if (await cleared(printBtn, "Print")) await printCopy();
  });

  // ---- Share… ----

  shareBtn.addEventListener("click", async () => {
    if (sharing) return;
    sharing = true;
    try {
      if (!(await cleared(shareBtn, "Share"))) return;
      await ready();
      await styled();
      const { openShareDialog } = await load.share();
      const sheet = getSheet();
      if (sheet && !destroyed) openShareDialog(sheet, shareBtn);
    } catch (err) {
      console.error("Study: the Share dialog couldn't open", err);
      if (!destroyed) showNotice("Share couldn’t open. Try again in a moment.");
    } finally {
      sharing = false;
    }
  });

  // ---- Present ----

  /**
   * Show the sheet to a room (sheet-present.js): Present's press, and the
   * editor's on arrival (`&present`, Featherboa's Phase 11d), which passes
   * `fullscreen: false` because a browser grants full screen only on a
   * click; the stage's own Full screen waits for the leader's.
   */
  async function present({ fullscreen = true } = {}) {
    // A shared sheet has no Present (SH6-11): presenting needs the presenter
    // view's window to find the sheet in the notebook.
    if (presenting || destroyed || shared) return;
    presenting = true;
    try {
      if (!(await cleared(presentBtn, "Present"))) {
        presenting = false;
        return;
      }
      await ready();
      await styled();
      const { openPresentation } = await load.present();
      const sheet = getSheet();
      if (!sheet || destroyed) {
        presenting = false;
        return;
      }
      await openPresentation({
        sheet,
        store,
        fullscreen,
        onClose: () => {
          presenting = false;
          if (presentBtn.isConnected && !el.contains(document.activeElement)) presentBtn.focus();
        },
      });
    } catch (err) {
      presenting = false;
      console.error("Study: present mode couldn't open", err);
      if (!destroyed) showNotice("Present mode couldn’t open. Try again in a moment.");
    }
  }
  presentBtn.addEventListener("click", () => present());

  // ---- Import into my notebook (a shared sheet) ----

  // Busy while the copy is written, `aria-disabled` so focus stays on it
  // (NB8-8); a failure says so and gives the button back. Once imported, the
  // host opens the reader's own copy in its place, and this row goes.
  let taking = false;
  takeBtn?.addEventListener("click", async () => {
    if (taking || destroyed || takeBtn.getAttribute("aria-disabled") === "true") return;
    taking = true;
    takeBtn.setAttribute("aria-disabled", "true");
    try {
      await shared.take();
    } catch (err) {
      console.error("Study: couldn't import the shared sheet", err);
      if (!destroyed) {
        showNotice("The sheet couldn’t be imported into your notebook. It is still here to print: try again in a moment.");
        takeBtn.removeAttribute("aria-disabled");
      }
    } finally {
      taking = false;
    }
  });

  // ---- Copy ----

  /**
   * Copy the copy shown, for Word, Google Docs, or Pages, as /sheets' Copy
   * does. The clipboard write starts in the press itself, with its words to
   * come (Safari refuses a write begun after the copy is made, as
   * chapter-tools.js's copyLater says), and a browser that won't take words
   * to come gets them once made.
   */
  function copyNow() {
    const copy = getCopy();
    let outcome = "copied";
    const made = (async () => {
      if (!(await cleared(more, "Copy"))) {
        outcome = "cancelled";
        return null;
      }
      try {
        await ready();
        const [{ renderCopy }, word] = await Promise.all([load.copy(), load.word()]);
        const sheet = getSheet();
        if (!sheet) throw new Error("no sheet");
        const article = await renderCopy(sheet, { copy, codes, answerKey: keyOn() });
        return { words: word.copyForWord(article), word };
      } catch (err) {
        console.error("Study: couldn't make the copy", err);
        outcome = "failed";
        return null;
      }
    })();
    const write = async () => {
      if (window.ClipboardItem && navigator.clipboard?.write) {
        try {
          const flavor = (type, pick) =>
            made.then((r) => {
              if (!r) throw new Error("nothing to copy");
              return new Blob([pick(r.words)], { type });
            });
          await navigator.clipboard.write([
            new ClipboardItem({
              "text/html": flavor("text/html", (w) => w.html),
              "text/plain": flavor("text/plain", (w) => w.text),
            }),
          ]);
          return true;
        } catch (_) {
          /* a write once the words are made, below */
        }
      }
      const r = await made;
      return r ? r.word.copyToClipboard(r.words) : false;
    };
    write().then((ok) => {
      if (destroyed || outcome === "cancelled") return;
      if (outcome === "failed") showNotice("The copy couldn’t be made. The sheet is unchanged: try again in a moment.");
      else showNotice(ok ? `${COPY_NAMES[copy]} copied. Paste it into your document.` : "Your browser didn’t allow the copy. Choose Copy again.");
    });
  }

  // ---- Save as ----

  /** A Save as item (E37): a file of the copy shown, or Print for a PDF; a Slides item, the room's screens. */
  async function saveAs(item) {
    if (!(await cleared(more, "Save"))) return;
    if (item.slides) return saveSlides(item);
    if (item.print) {
      // Said before the print window opens, since it holds the page until closed.
      showNotice("In the print window, choose “Save as PDF” as the printer.");
      await printCopy();
      return;
    }
    try {
      await ready();
      const sheet = getSheet();
      if (!sheet || destroyed) return;
      const copy = getCopy();
      const [{ renderCopy }, { readCopy }, save, { documentFileName }] = await Promise.all([load.copy(), load.word(), load.save(), load.doc()]);
      const fileName = documentFileName(sheetName(sheet), copy, item.ext);
      showNotice("Making the file…");
      const article = await renderCopy(sheet, { copy, codes, answerKey: keyOn() });
      const doc = await save.drawCodes(readCopy(article));
      const write = await save.writerFor(item.id);
      const bytes = await write(doc, { title: sheetName(sheet), version: COPY_NAMES[copy], paper: paper.get(), date: Date.now() });
      save.download(bytes, item.mime, fileName);
      showNotice(`Saved ${fileName}.${doc.codesMissing ? ` ${save.CODES_MISSING}` : ""}`);
    } catch (err) {
      console.error("Study: couldn't make the file", err);
      if (!destroyed) showNotice("The file couldn’t be made. The sheet is unchanged: try again in a moment.");
    }
  }

  /**
   * A Slides item (E37 phase B): the room's screens as a .pptx or .odp, or
   * printed one to a page for a PDF. Saved from the participant's copy they
   * have no speaker notes (SEC3-3).
   */
  async function saveSlides(item) {
    if (item.print && (printing() || document.documentElement.dataset.sheetSlides)) return;
    showNotice(item.print ? "Laying out the slides…" : "Making the slides…");
    try {
      await ready();
      await styled();
      const sheet = getSheet();
      if (!sheet || destroyed) return;
      const { printSlides, readSlides } = await load.slides();
      const deck = await readSlides(sheet, { participant: getCopy() === "participant" });
      if (item.print) {
        showNotice("In the print window, choose “Save as PDF” as the printer.");
        await printSlides(deck);
        return;
      }
      const [{ documentFileName }, save] = await Promise.all([load.doc(), load.save()]);
      const fileName = documentFileName(sheetName(sheet), "slides", item.ext);
      const write = await save.writerFor(item.id);
      save.download(await write(deck, { title: sheetName(sheet), date: Date.now() }), item.mime, fileName);
      showNotice(`Saved ${fileName}.${deck.codesMissing ? ` ${save.CODES_MISSING}` : ""}`);
    } catch (err) {
      console.error("Study: couldn't make the slides", err);
      if (!destroyed) showNotice("The slides couldn’t be made. The sheet is unchanged: try again in a moment.");
    }
  }

  // ---- More ----

  let menus = []; // the menus open now, More's first, then a second beside it
  let opening = false;

  function closeMenus({ refocus = false } = {}) {
    if (!menus.length) return;
    // Removing a menu blurs its focused line, whose focusout would close
    // again: the list is emptied before anything is removed.
    const all = menus;
    menus = [];
    for (const m of all) m.destroy();
    more.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", outside, true);
    document.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("resize", onResize);
    if (refocus) more.focus();
  }
  const outside = (e) => {
    if (!menus.some((m) => m.el.contains(e.target)) && !more.contains(e.target)) closeMenus();
  };
  // A menu fixed to the window closes when what it hangs from moves (E179):
  // a scroll of the page or a pane holding the row. The desk under the row
  // scrolls without moving More, and a Text size or a paper laid out again
  // may scroll it, so that keeps the menu open.
  const onScroll = (e) => {
    const target = e.target;
    if (menus.some((m) => m.el.contains(target))) return;
    if (target === document || (target instanceof Node && target.contains(more))) closeMenus();
  };
  const onResize = () => closeMenus();

  function watch(menu) {
    menu.el.addEventListener("focusout", (e) => {
      const to = e.relatedTarget;
      if (to instanceof Node && !menus.some((m) => m.el.contains(to) || m.button === to)) closeMenus();
    });
    if (menus.length === 1) {
      document.addEventListener("pointerdown", outside, true);
      document.addEventListener("scroll", onScroll, true);
      window.addEventListener("resize", onResize);
    }
  }

  /** The open menus' switches and choices read their state again, and Text size its size. */
  function refreshMenus() {
    for (const m of menus) m.refresh();
    const hint = menus[0]?.items.find((b) => b.dataset.key === "size")?.querySelector(".desk-tabmenu__hint");
    if (hint && !readOnly()) setWords(hint, `${shownSize()} pt`);
  }

  /** Put away the second menu, if one is open, its line no longer expanded. */
  function closeSub() {
    for (const s of menus.splice(1)) {
      s.button.setAttribute("aria-expanded", "false");
      s.destroy();
    }
  }

  async function openMore() {
    if (opening || destroyed) return;
    opening = true;
    warm();
    let floatMenu;
    let saveGroups;
    try {
      [{ floatMenu }, { SAVE_GROUPS: saveGroups }] = await Promise.all([load.menu(), load.doc()]);
    } catch (err) {
      console.error("Study: a sheet's More couldn't open", err);
      if (!destroyed) showNotice("More couldn’t open. Try again in a moment.");
      return;
    } finally {
      opening = false;
    }
    if (destroyed || !more.isConnected) return;
    closeMenus();
    const lines = moreLines(floatMenu, saveGroups);
    const m = floatMenu({ button: more, label: "More", lines, onClose: ({ refocus }) => closeMenus({ refocus }) });
    menus = [{ ...m, button: more }];
    more.setAttribute("aria-expanded", "true");
    watch(menus[0]);
    // Pointing at a line that opens nothing puts the second menu away again.
    for (const b of m.items) {
      if (b.getAttribute("aria-haspopup") === "menu") continue;
      b.addEventListener("pointerenter", () => closeSub());
    }
    m.first()?.focus();
  }

  /**
   * More's lines, grouped: what to make of the sheet (Copy, Save as ▸), what
   * those carry (QR codes; the answer key on the participant's copy), how it
   * prints (the paper, the Text size ▸), and Save as template.
   */
  function moreLines(floatMenu, saveGroups) {
    const ro = readOnly();
    const lines = [
      {
        label: "Copy",
        key: "copy",
        run: () => {
          closeMenus({ refocus: true });
          copyNow();
        },
      },
      {
        label: "Save as",
        key: "save",
        opens: true,
        run: (b) => openSave(floatMenu, saveGroups, b, { focus: true }),
        hover: (b) => openSave(floatMenu, saveGroups, b, { focus: false }),
      },
      { rule: true },
      {
        label: "Show QR codes",
        key: "codes",
        toggle: true,
        checked: () => codes,
        run: () => {
          codes = !codes;
          refreshMenus();
          onShowing();
        },
      },
    ];
    if (getCopy() === "participant" && !shared) {
      lines.push({
        label: "Add answer key",
        key: "answer-key",
        toggle: true,
        checked: () => answerKey,
        run: () => {
          answerKey = !answerKey;
          drawKeyNote();
          refreshMenus();
          onShowing();
        },
      });
    }
    lines.push(
      { rule: true },
      {
        heading: "Paper",
        lines: Object.entries(PAPERS).map(([key, p]) => ({
          label: p.name,
          key: `paper-${key}`,
          radio: true,
          checked: () => paper.get() === key,
          run: () => {
            if (paper.get() !== key) {
              paper.set(key);
              drawPrintHint();
            }
            refreshMenus();
          },
        })),
      },
    );
    // A sheet made with a newer version of Study is read only here: its size
    // shows nothing to choose, and pointing at it opens nothing. A shared
    // sheet's size is the sharer's, so it has none.
    if (!shared) {
      lines.push(
        ro
          ? { label: "Text size", key: "size", disabled: true, hint: "Made with a newer version of Study" }
          : {
              label: "Text size",
              key: "size",
              opens: true,
              hint: `${shownSize()} pt`,
              run: (b) => openSize(floatMenu, b, { focus: true }),
              hover: (b) => openSize(floatMenu, b, { focus: false }),
            },
      );
    }
    // Last, the drawing's Import (SH-25), a sheet file someone sent, opened
    // as their link would be (sheet-file.js), then Save as template. A shared
    // sheet has neither: its Import is the row's own.
    const last = [];
    if (!shared && canImportFile()) {
      last.push({
        label: IMPORT_LABEL,
        key: "import",
        run: () => {
          closeMenus({ refocus: true });
          // From the press itself, since a browser opens its picker only from one.
          importSheetFile({ problem: (text) => showNotice(text) });
        },
      });
    }
    if (keep) {
      const why = keep.why();
      last.push({
        label: "Save as template",
        key: "keep",
        disabled: Boolean(why) || keep.busy(),
        ...(why ? { hint: why } : {}),
        run: () => {
          closeMenus({ refocus: true });
          keep.run();
        },
      });
    }
    if (last.length) lines.push({ rule: true }, ...last);
    return lines;
  }

  /** The second menu beside `parent`, More's line that opens it. */
  function openSub(floatMenu, parent, { label, lines }, focus) {
    if (menus[1]?.button === parent) {
      if (focus) menus[1].first()?.focus();
      return;
    }
    closeSub();
    const m = floatMenu({
      button: parent,
      label,
      lines,
      sub: true,
      onClose: ({ refocus, key, all }) => {
        if (all) {
          closeMenus();
          return;
        }
        // Escape or the left arrow step back to the line it came from.
        closeSub();
        if (refocus || key) parent.focus();
      },
    });
    parent.setAttribute("aria-expanded", "true");
    menus.push({ ...m, button: parent });
    watch(menus[menus.length - 1]);
    if (focus) m.first()?.focus();
  }

  /** Save as ▸: the documents and the slides (SAVE_GROUPS), of the copy shown. */
  function openSave(floatMenu, saveGroups, parent, { focus }) {
    openSub(floatMenu, parent, {
      label: `Save ${COPY_NAMES[getCopy()].toLowerCase()} as`,
      lines: saveGroups.map((group) => ({
        heading: group.label,
        lines: group.items.map((item) => ({
          label: item.label,
          key: `save-${item.id}`,
          run: () => {
            closeMenus({ refocus: true });
            saveAs(item).catch((err) => console.error("Study: Save as didn't finish", err));
          },
        })),
      })),
    }, focus);
  }

  /** Text size ▸: the sheet's sizes (E101), the one it prints at chosen. */
  function openSize(floatMenu, parent, { focus }) {
    openSub(floatMenu, parent, {
      label: "Text size",
      lines: SHEET_TEXT_SIZES.map((pt) => ({
        label: `${pt} pt${pt === SHEET_TEXT_SIZE ? " (standard)" : pt === SHEET_TEXT_SIZES.at(-1) ? " (large print)" : ""}`,
        key: `size-${pt}`,
        radio: true,
        checked: () => shownSize() === pt,
        run: () => pickSize(pt),
      })),
    }, focus);
  }

  /** Change the sheet's Text size, shown chosen at once and for good once its save lands. */
  function pickSize(pt) {
    if (readOnly() || shownSize() === pt) return;
    chosenSize = pt;
    refreshMenus();
    Promise.resolve()
      .then(() => textSize.set(pt))
      .catch(() => {})
      .finally(() => {
        if (chosenSize === pt) chosenSize = null;
        refreshMenus();
      });
  }

  more.addEventListener("click", () => {
    if (menus[0]?.button === more) closeMenus({ refocus: true });
    else openMore();
  });
  more.addEventListener("keydown", (e) => {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !menus.length) {
      e.preventDefault();
      openMore();
    }
  });

  // ---- drawing ----

  function drawPrintHint() {
    const p = PAPERS[paper.get()] ?? PAPERS.letter;
    setWords(printHint, `Prints the ${COPY_NAMES[getCopy()].toLowerCase()} on ${p.name}.`);
  }

  /** Where the answer key prints, while it is on and the participant's copy has blanks to answer. */
  function drawKeyNote() {
    const sheet = getSheet();
    keyNote.hidden = !(sheet && keyOn() && modulesForCopy(sheet, "participant").some((m) => m?.type === "passage" && m.blanks?.length));
  }

  function draw() {
    const sheet = getSheet();
    if (!sheet) return;
    setWords(name, sheetName(sheet));
    drawPrintHint();
    drawKeyNote();
    refreshMenus();
  }

  draw();

  return {
    el,
    keyNote,
    draw,
    showing: () => ({ codes, answerKey: shared ? shared.answerKey === true : answerKey }),
    present,
    destroy() {
      destroyed = true;
      closeMenus();
    },
  };
}
