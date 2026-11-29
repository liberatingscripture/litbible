// src/scripts/desk/actions.js
//
// Study's actions in the verse menu and the selection panel (STUDY-DESK.md,
// placement 1; Featherboa's "Beside scripture," BS-01 to BS-09).
// chapter-tools.js builds each panel from the one list
// (src/lib/verse-actions.mjs) and offers it through `lit:panel-actions` before
// placing it; this takes Study's part by key (`d.action`, `d.place`):
//   - Highlight, across the top: one press highlights in the last color used
//     (the color of the reader's most recently made or changed highlight, read
//     from the notebook in the write's own transaction; else the first of
//     COLORS), then shows the four colors and Remove highlight beneath, the
//     current color pressed. A color recolors and Remove takes it off, each
//     closing the panel. Words that already hold a highlight this reader may
//     change are left as they are: the press shows the choices with that
//     color pressed. From the verse menu it marks the verse or range; from a
//     selection, the selected words, and the selection is cleared (it would
//     hide the color) while the panel stays open on the choices (`acting`).
//     The Read page and /desk always offer it (a color turns the page's
//     highlights on if they were hidden). How a new highlight meets the ones
//     already there is src/lib/desk-highlights.mjs's; this reads the page,
//     asks it for a plan, and commits that.
//   - Note, across the top: the note editor, in the menu's place. From the
//     verse menu a note covers the verse or range; from a selection it quotes
//     the selected words.
//   - Bookmark, across the top: on a verse with none, one press adds one and
//     opens its form at once, so it is named as it is made (BVJ, 2026-11-04).
//     On a verse with one, the press shows its choices beneath: Remove, Edit…,
//     Start following (E44) for one that moves, Add bookmark for the kind the
//     verse lacks (the form's switch locked to that kind), and for the
//     bookmark this tab is moving, which only rests here, its line, Leave it
//     here, and Edit….
//   - Add to sheet… and Add to collection…, rows (sheets/sheet-add.js,
//     collections/collection-add.js), on the Read page and /desk's LIT pane,
//     where a pick of the Sheets pane's sheet goes through that pane
//     (`paneSheet`, which desk-page.js hands in).
//   - Print…, a step among Share's choices (E40, Q149; print-part.js): this verse or range,
//     or the selected words, plainly, with my notes, or with room to write.
//     The Read page's own chapter only, never /desk.
//   - Show in Notebook, the last row: This verse at the verse, on every
//     chapter the page holds (BS-08, BS-20, WB-14). Not on /desk.
// A finger's chips get the same actions; what shows beneath a top action
// shows there too, and Print's three are flat chips under "Print."

import { COLORS, createRecord, quoteFields } from "../../lib/desk-records.mjs";
import { bookmarksOn, planBookmark, planUnbookmark, planWrite, recordReference } from "../../lib/desk-store-core.mjs";
import { rangeOf } from "../../lib/anchor-core.mjs";
import { rangeToOffsets } from "../../lib/desk-anchor-dom.mjs";
import {
  COLOR_WORDS,
  overlappingHighlights,
  placeHighlights,
  planHighlight,
} from "../../lib/desk-highlights.mjs";
import { labelOf } from "../../lib/verse-actions.mjs";
import { iconNode } from "../../lib/icons.mjs";
import { bookKeyToLabel } from "../../data/books.js";
import { bookmarkedMessage, highlightedMessage } from "../../lib/desk-announce.mjs";
import { closePanel, currentPanel } from "../lit-panel.js";
import { kitButton } from "../panel-pieces.js";
import { setTip } from "../tip.js";
import { partChoices } from "../../lib/desk-print-part.mjs";
import { openBookmarkForm } from "./bookmark-form.js";
import { followsHere, isPausedHere, restingId } from "./bookmark-follow.js";
import { startFollowingNow, stopFollowingNow } from "./bookmark-stop.js";
import { openNoteEditor } from "./note-editor.js";
import { createSheetAdd } from "./sheets/sheet-add.js";
import { createCollectionAdd } from "./collections/collection-add.js";
import { getSetting, hiddenNotice, highlightSetting, highlightsSupported, setSetting } from "./note-settings.js";
import { blockAt, chapterTextFor, pageChapter } from "./page.js";
import { undoEntry } from "./history.js";
import { announce, showNotice, showUndo } from "./undo-bar.js";

/**
 * The color a press of Highlight uses: the one the reader last made or
 * changed a highlight in, by its `modified` stamp, read from `notebook` (every
 * record), else the first of COLORS. Nothing new is stored for it.
 */
export function lastHighlightColor(notebook) {
  let last = null;
  for (const r of notebook ?? []) {
    if (r?.kind !== "highlight" || !COLORS.includes(r.color)) continue;
    if (!last || String(r.modified ?? "") > String(last.modified ?? "")) last = r;
  }
  return last ? last.color : COLORS[0];
}

/** A line of choices beneath a top action: its buttons side by side. */
function line(...nodes) {
  const l = document.createElement("div");
  l.className = "lit-panel__line";
  l.append(...nodes);
  return l;
}

export function initActions({ store, ctx, showVerse = null, printPart = null, paneSheet = null }) {
  if (!store) return;
  const here = pageChapter();
  const sheetRow = createSheetAdd({ store, ctx, paneSheet });
  const collectionRow = createCollectionAdd({ store, ctx });

  document.addEventListener("lit:panel-actions", (e) => {
    const d = e.detail;
    // A panel built from the one list (chapter-tools.js) has places by key;
    // another (the glossary's) is prose-actions.js's.
    if (typeof d?.action !== "function" || typeof d.place !== "function") return;
    // A chapter the reading page loaded beside its own names itself
    // (read-on.js, through chapter-tools.js's view), as a LIT pane's does;
    // Print acts on the page's own chapter alone.
    const own = d.view === "study" && Boolean(here) && (!d.chapter || (d.book === here.bookKey && d.chapter === here.chapter));
    const where = own
      ? { bookKey: here.bookKey, chapter: here.chapter }
      : (d.view === "study" || d.view === "read" || d.view === "desk") && d.book && d.chapter
        ? { bookKey: d.book, chapter: d.chapter }
        : null;
    if (!where) return;
    const notes = d.view === "study" || d.view === "desk";
    const chips = Boolean(d.panel?.classList.contains("lit-panel--chips"));

    // A bookmark is one verse: the first the menu or selection covers.
    const verse = d.start;
    const place = { ...where, verse };
    const ref = `${bookKeyToLabel(where.bookKey)} ${where.chapter}:${verse}`;

    // Across the top, in the list's order: Highlight, Note, Bookmark. No
    // Highlight where this page can't read the words (a mark can't be placed
    // without them), nor in a selection panel where the page's highlights
    // are hidden on a page that doesn't turn them on (Read View's, retired).
    if (highlightsSupported() && (d.view !== "read" || getSetting(highlightSetting()) === "on") && markOf(d, where)) {
      d.action("highlight", ({ show }) => pressHighlight(d, where, show));
    }
    if (notes) {
      const note = d.action("note", ({ button }) => addNote(d, where, button), { choices: false });
      note.setAttribute("aria-haspopup", "dialog");
    }

    // One press is one change: a button stands down until the panel closes, and
    // each change is planned over the notebook as it is when written, so a press
    // before the panel has read the chapter never saves a second bookmark of a
    // kind the verse holds (BA16).
    let busy = false;
    const guarded = (btn, work) => async () => {
      if (busy) return;
      busy = true;
      btn.setAttribute("aria-disabled", "true");
      d.acting?.();
      try {
        await work(btn);
      } catch (err) {
        console.error("Study Desk: the bookmark couldn't be changed", err);
        // Said in the bar, as the editor says it in its own place (NB8-2). The
        // menu stays open, so the press can be tried again.
        showNotice("That couldn’t be saved in this browser, so nothing changed. Try again.");
        busy = false;
        btn.removeAttribute("aria-disabled");
      }
    };

    // Make a bookmark of the given kind and open its form, the switch fixed at
    // the kind (`lock`) when the verse already holds the other one.
    const addBookmark = (follow, lock) => async (btn) => {
      const now = new Date().toISOString();
      const record = createRecord("bookmark", { ...place, endVerse: verse, ...(follow ? { follow: true } : {}) }, { now, ...ctx() });
      const resting = restingId();
      await store.change(({ all }) => all().then((records) => planBookmark(records, record, { except: resting })));
      const hidden = hiddenNotice("bookmarks", bookmarkedMessage(ref));
      if (hidden) showUndo(hidden.message, hidden.show, { label: hidden.label });
      else announce(bookmarkedMessage(ref));
      // The form for its name and "Move as I read" opens at once, in the menu's
      // place (BVJ, 2026-11-04); closing it leaves the bookmark as made.
      editBookmark(d, record, btn, lock);
    };

    const removeBookmark = (b) => async (btn) => {
      const resting = restingId();
      const plan = await store.change(({ all }) =>
        all().then((records) => planUnbookmark(records, place, ctx(), { id: b.id, except: resting })),
      );
      // The change this made, read at once: the undo button, like Ctrl+Z, takes
      // back exactly this one (history.js).
      const entry = plan ? store.lastEntry() : null;
      btn.replaceChildren(iconNode("check"), "Removed");
      setTimeout(closePanel, 700);
      if (entry) showUndo(`Bookmark on ${ref} removed.`, () => undoEntry(entry));
    };

    const plain = chips ? "tinted" : "plain";

    /**
     * Bookmark's choices on a verse that holds one (BVJ, 2026-11-04): each of
     * its bookmarks with Remove, Edit… and, for one that moves, Start
     * following; Add bookmark for the kind it lacks; and the bookmark this tab
     * is moving, which only rests here, with its line, Leave it here, and
     * Edit…. Null on a verse with nothing, whose press adds one.
     */
    function bookmarkChoices(records) {
      const resting = restingId();
      const held = bookmarksOn(records, place, { except: resting });
      const restingHere = resting ? bookmarksOn(records, place).find((b) => b.id === resting) : null;
      if (!held.length && !restingHere) return null;
      const out = [];
      const kindWord = (b) => (b.follow === true ? "bookmark that moves" : "bookmark that stays put");
      for (const b of held) {
        const both = held.length > 1;
        // "Remove bookmark “Advent”": the name, cut where it won't fit, after the
        // word that says what is removed (BVJ, 2026-11-04); the full name is the
        // button's accessible name.
        const named = b.label ? `bookmark ${shownName(b.label)}` : both ? kindWord(b) : "bookmark";
        const whole = b.label ? `bookmark “${b.label}”` : named;
        const remove = kitButton(`Remove ${named}`, { level: "danger" });
        remove.setAttribute("aria-label", `Remove ${whole}`);
        remove.addEventListener("click", guarded(remove, removeBookmark(b)));
        const edit = kitButton(b.label || both ? `Edit ${named}…` : "Edit bookmark…", { level: plain });
        edit.setAttribute("aria-label", `Edit ${whole}`);
        edit.addEventListener("click", () => editBookmark(d, b, edit));
        // Edit sits right beside Remove (BVJ, 2026-11-04). A bookmark that
        // moves, and isn't the one this tab follows (that one only rests here,
        // below), has "Start following" beside Edit (E44), where this page
        // can follow the reader.
        const items = [remove, edit];
        if (b.follow === true && followsHere()) {
          const start = kitButton("Start following", { level: plain });
          start.setAttribute("aria-label", `Start following ${whole}`);
          start.addEventListener("click", () => {
            d.acting?.();
            startFollowingNow(b, ref);
            closePanel();
          });
          items.push(start);
        }
        out.push(line(...items));
      }
      // A verse takes a bookmark of each kind; the one it lacks may be added,
      // under the one name (CT-08), the form's switch locked to its kind.
      const adds = [];
      if (held.length && !held.some((b) => b.follow === true)) adds.push([true, true]);
      if (held.length && !held.some((b) => b.follow !== true)) adds.push([false, false]);
      if (!held.length) adds.push([false, null]);
      for (const [follow, lock] of adds) {
        const add = kitButton("Add bookmark", { level: plain });
        add.addEventListener("click", guarded(add, addBookmark(follow, lock)));
        out.push(line(add));
      }
      // The bookmark this tab is moving rests here: it isn't the verse's, so
      // there is no Remove, only letting it stay here, or editing it.
      if (restingHere) {
        const paused = isPausedHere(restingHere.id);
        const name = restingHere.label ? `“${restingHere.label}”` : "A bookmark";
        const said = document.createElement("p");
        said.className = "lit-panel__hint";
        said.textContent = `${name} is resting here while it ${paused ? "waits for you" : "follows you"}.`;
        const leave = kitButton("Leave it here", { level: plain });
        leave.addEventListener("click", () => {
          d.acting?.();
          stopFollowingNow(ref);
          closePanel();
        });
        const edit = kitButton("Edit bookmark…", { level: plain });
        edit.addEventListener("click", () => editBookmark(d, restingHere, edit));
        out.push(said, line(leave, edit));
      }
      return out;
    }

    d.action("bookmark", async ({ button, show }) => {
      if (busy) return;
      let records;
      try {
        records = await store.byChapter(where.bookKey, where.chapter);
      } catch (err) {
        console.error("Study Desk: the verse menu couldn't read the verse's bookmarks", err);
        showNotice("That couldn’t be read in this browser, so nothing changed. Try again.");
        return;
      }
      const choices = bookmarkChoices(records);
      if (choices) {
        d.acting?.();
        show(choices);
      } else {
        await guarded(button, addBookmark(false, null))();
      }
    });

    // The rows, in the list's order: Add to sheet… (S12; E170), Add to
    // collection… (D13), and Show in Notebook last; and Print… among Share's
    // choices (E40, Q149).
    const sheetBox = sheetRow(d, where);
    if (sheetBox) d.place("sheet", sheetBox);
    const collectionBox = collectionRow(d, where);
    if (collectionBox) d.place("collection", collectionBox);
    const print = own || d.view !== "study" ? printChoices(d, where, chips) : null;
    if (print) d.place("print", print);
    if (d.view === "study" && showVerse) {
      const show = kitButton(labelOf("notebook"), { level: plain, icon: "notebook" });
      show.addEventListener("click", () => {
        d.acting?.();
        closePanel();
        showVerse(d.start, { book: where.bookKey, chapter: where.chapter });
      });
      d.place("notebook", show);
    }
  });

  /**
   * Print (E40): the verse or range (the Read page's verse menu) or the
   * selected words (its selection panel) printed plainly, with my notes, or
   * with room to write (desk/print-part.js). A step among Share's choices
   * (Q149): "Print…" gives its place to the three, as Share image… does to its
   * questions, on a line of their own, and Share's choices going away put it
   * back (`reset`; `onBegin` is the panel's, to put Share image… back). A
   * finger's chips get the three flat, under a small "Print" heading. Null
   * where the page can't print a part, and for a panel whose words it can't
   * read.
   */
  function printChoices(d, where, chips) {
    if (!printPart?.can()) return null;
    const verses = d.kind === "verse" && d.view === "study";
    const words = d.kind === "selection" && (d.view === "study" || d.view === "read") && Boolean(d.richText);
    if (!verses && !words) return null;
    const run = (kind) => {
      d.acting?.();
      const part = { start: d.start, end: d.end, ref: d.ref };
      closePanel();
      if (words) {
        window.getSelection()?.removeAllRanges();
        return printPart.printSelection(kind, { ...part, bookKey: where.bookKey, chapter: where.chapter, richText: d.richText });
      }
      return printPart.printVerses(kind, part);
    };
    const choices = () =>
      partChoices({ what: words ? "selection" : "verse", start: d.start, end: d.end, notebook: true }).map((c) => {
        const b = kitButton(c.label, { level: chips ? "tinted" : "plain" });
        b.addEventListener("click", () => {
          run(c.kind).catch((err) => console.error("Study Desk: the print didn't start", err));
        });
        return b;
      });
    if (chips) {
      const box = document.createElement("div");
      box.className = "desk-print-part";
      const label = document.createElement("p");
      label.className = "lit-panel__subheading";
      label.textContent = "Print";
      box.append(label);
      for (const b of choices()) {
        const r = document.createElement("div");
        r.className = "lit-panel__row";
        r.append(b);
        box.append(r);
      }
      return box;
    }
    const step = document.createElement("div");
    step.className = "desk-print-step lit-panel__step";
    const start = kitButton(labelOf("print"), { level: "plain" });
    start.addEventListener("click", () => {
      const hadFocus = step.contains(document.activeElement);
      d.acting?.();
      step.onBegin?.();
      const group = document.createElement("div");
      group.className = "desk-print-step__choices lit-panel__line";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", "Print");
      group.append(...choices());
      step.replaceChildren(group);
      step.classList.add("lit-panel__step--open");
      if (hadFocus) group.querySelector("button")?.focus();
    });
    step.append(start);
    step.reset = () => {
      step.classList.remove("lit-panel__step--open");
      if (step.firstChild !== start) step.replaceChildren(start);
    };
    return step;
  }

  // The bookmark is one verse: the first the menu or selection covers.
  function editBookmark(d, record, btn, lock = null) {
    d.acting?.();
    const trigger = (d.kind === "selection" && d.range) || currentPanel()?.trigger || btn;
    const restoreFocus =
      currentPanel()?.restoreFocus ?? (d.kind === "selection" ? verseNumberOf(d.range, d.start) : null);
    openBookmarkForm({ trigger, store, ctx, record, restoreFocus, lock });
  }

  function addNote(d, where, btn) {
    d.acting?.();
    let draft = { ...where, verse: d.start, endVerse: d.end };
    // The LIT pane on /desk reads its own chapter; the reading page, the
    // chapter the menu was opened in.
    const textOf = d.textFor ?? (() => chapterTextFor(where.bookKey, where.chapter));
    if (d.kind === "selection" && d.range) {
      try {
        const text = textOf();
        const offsets = rangeToOffsets(text, d.range);
        if (offsets) draft = { ...where, ...quoteFields(text, offsets[0], offsets[1]) };
      } catch (err) {
        console.error("Study Desk: couldn't read the selection; the note covers its verses", err);
      }
    }
    // Opens beside what the menu was opened from: the verse number, or the
    // selection.
    const trigger = (d.kind === "selection" && d.range) || currentPanel()?.trigger || btn;
    // A selection's panel has no button to return to, so focus goes back to
    // the verse number the selection starts in once the note is saved or
    // cancelled (BA21).
    const restoreFocus =
      currentPanel()?.restoreFocus ?? (d.kind === "selection" ? verseNumberOf(d.range, d.start) : null);
    openNoteEditor({ trigger, store, ctx, ref: recordReference(draft), draft, restoreFocus, text: textOf });
  }

  /**
   * The words a panel acts on, as chapter text: { text, start, end }, or null
   * when this page doesn't show the chapter or the words can't be found. A
   * verse menu covers its verse or range; a selection, the selected words,
   * or its verses where the selection can't be read. The text is read fresh
   * on every call and used at once: its map points at today's DOM nodes, so
   * it is never kept across a change to the page.
   */
  function markOf(d, where) {
    try {
      // The LIT pane on /desk reads its own chapter; the Read page, the
      // chapter's.
      const text = d.textFor ? d.textFor() : chapterTextFor(where.bookKey, where.chapter);
      if (!text) return null;
      let offsets = null;
      if (d.kind === "selection" && d.range) {
        try {
          offsets = rangeToOffsets(text, d.range);
        } catch (err) {
          console.error("Study Desk: couldn't read the selection; the highlight covers its verses", err);
        }
      }
      offsets ??= rangeOf(text, d.start, d.end);
      return offsets ? { text, start: offsets[0], end: offsets[1] } : null;
    } catch (err) {
      console.error("Study Desk: couldn't read the page for a highlight", err);
      return null;
    }
  }

  /**
   * Highlight's choices: a color dot for each color (the kit's dot, named in
   * words, `current` pressed), then Remove highlight while the words hold one.
   */
  function highlightChoices(d, where, current) {
    const dots = document.createElement("div");
    dots.className = "desk-hl-dots";
    dots.setAttribute("role", "group");
    dots.setAttribute("aria-label", "Highlight color");
    for (const color of COLORS) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "kit-dot desk-hl-dot";
      dot.dataset.color = color;
      const word = COLOR_WORDS[color];
      dot.setAttribute("aria-label", `Highlight ${word}`);
      dot.setAttribute("aria-pressed", String(color === current));
      setTip(dot, word.charAt(0).toUpperCase() + word.slice(1));
      dot.addEventListener("click", () => highlight(d, where, color));
      dots.append(dot);
    }
    const remove = kitButton("Remove highlight", { level: "danger" });
    remove.hidden = !current;
    remove.addEventListener("click", () => highlight(d, where, null));
    return [line(dots, remove)];
  }

  // One press at a time: a second click while the first is still reading the
  // notebook would plan against records that don't have its result yet.
  let busy = false;

  /** Write a highlight plan, then say it in the undo bar (E144) and show it. */
  function afterHighlight(plan, d, where, color) {
    const changed = plan && (plan.put.length > 0 || plan.remove.length > 0);
    const entry = changed ? store.lastEntry() : null;
    // A reader who just highlighted should see it, so hidden highlights come
    // back on; the most recent action wins. Only a color does this: taking a
    // highlight off asks nothing of the switch.
    const name = highlightSetting();
    if (color && getSetting(name) === "off") setSetting(name, "on");
    const ref = recordReference({ ...where, verse: d.start, endVerse: d.end });
    // Every highlight that changed the notebook gets the bar, a plain new one
    // included (E144; BVJ, 2026-11-17).
    if (entry && color === null) showUndo(`Highlight on ${ref} removed.`, () => undoEntry(entry));
    else if (entry && color) showUndo(highlightedMessage(COLOR_WORDS[color], ref), () => undoEntry(entry));
    // The selection has done its job, and would hide the new color.
    if (d.kind === "selection") window.getSelection()?.removeAllRanges();
  }

  /** The plan of a highlight in `color` (null: off) over the words, read and written at once. */
  const planFor = (d, where, mark, color, notebook) => {
    const { text } = mark;
    const records = notebook.filter((r) => r.bookKey === where.bookKey && r.chapter === where.chapter);
    const placed = placeHighlights(text, records, ctx().contentVersion);
    const made = planHighlight({
      chapter: text,
      placed,
      start: mark.start,
      end: mark.end,
      color,
      blockAt: (pos) => blockAt(text, pos),
      where,
      now: new Date().toISOString(),
      ctx: ctx(),
      notebook,
    });
    return { ...made, ...planWrite(made) };
  };

  /**
   * The Highlight press: the words in the last color used, unless they
   * already hold a highlight this reader may change; then the choices. The
   * panel stays open on them, a selection's too (`acting`).
   */
  async function pressHighlight(d, where, show) {
    if (busy) return;
    busy = true;
    d.acting?.();
    try {
      const mark = markOf(d, where);
      if (!mark) return;
      let current = null;
      // Read, planned and written in one transaction, so a write from another
      // tab between the two can't be overwritten from a stale copy (DI-9).
      // The whole notebook goes in too, so a collection holding a highlight
      // that changes id follows it in the same write (D13).
      const plan = await store.change(async ({ all }) => {
        const notebook = await all();
        const records = notebook.filter((r) => r.bookKey === where.bookKey && r.chapter === where.chapter);
        const held = overlappingHighlights(placeHighlights(mark.text, records, ctx().contentVersion), mark.start, mark.end);
        if (held.length) {
          current = held[0].record.color;
          return null;
        }
        current = lastHighlightColor(notebook);
        return planFor(d, where, mark, current, notebook);
      });
      afterHighlight(plan, d, where, plan ? current : null);
      show(highlightChoices(d, where, current));
    } catch (err) {
      console.error("Study Desk: couldn't change the highlight", err);
      showNotice("The highlight couldn’t be saved in this browser, so nothing changed. Try again.");
    } finally {
      busy = false;
    }
  }

  /**
   * A color from Highlight's choices, or Remove (`color` null): the words
   * recolored, or the highlighting taken off them, then the panel closes. The
   * plan is made from the records and the page as they are now, both read at
   * the press.
   */
  async function highlight(d, where, color) {
    if (busy) return;
    busy = true;
    d.acting?.();
    try {
      const mark = markOf(d, where);
      if (mark) {
        const plan = await store.change(async ({ all }) => planFor(d, where, mark, color, await all()));
        afterHighlight(plan, d, where, color);
      }
    } catch (err) {
      console.error("Study Desk: couldn't change the highlight", err);
      showNotice("The highlight couldn’t be saved in this browser, so nothing changed. Try again.");
    } finally {
      busy = false;
      closePanel();
    }
  }
}

/**
 * The verse number of `verse` in the chapter text `range` starts in: the
 * Read page's, or the LIT pane's own (ids there carry the pane and chapter,
 * hence the suffix match). Null when it isn't to be found.
 */
function verseNumberOf(range, verse) {
  const at = range?.startContainer;
  const box = (at instanceof Element ? at : at?.parentElement)?.closest(".chapter-paragraphs");
  return box?.querySelector(`sup.vn[id$="v${verse}"]`) ?? null;
}

/** A bookmark's name as the menu shows it: in quotes, cut with an ellipsis when long. */
function shownName(name, max = 14) {
  const letters = Array.from(name);
  return `“${letters.length > max ? `${letters.slice(0, max).join("").trimEnd()}…` : name}”`;
}
