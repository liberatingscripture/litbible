// src/scripts/desk/sheets/sheet-page-paper.js
//
// What the paper prints around a sheet's parts, drawn on Study's page as the
// paper draws it (Featherboa's Phase 11d; SITE-FEATHERBOA.md, "Sheets"; the
// ledger's SH-35): a code to scan beside the first passage from each chapter
// while More's Show QR codes is on (sheet-copy.js's codeFigure, floated as on
// paper), and the group's answer key as the participant's copy's last page
// while Add answer key is on (answerKeySection, after the page's foot, so the
// paginator starts a page for it). Over the page, on the desk, the "what
// prints" notice /sheets showed over its paper: where a blank's words print
// again on the participant's copy, never on a shared sheet (SH6-2).
//
// Each is drawn by the paper's own functions, so the page and the paper can't
// disagree, and they come by import() when first wanted: the editor's chunk
// stays light (test/desk-sheet-copy-style.test.js). The editor calls `draw`
// after each save, so nothing here takes a node out of the page unless what
// it draws changed, which typing never does, and the notice, whose words do
// follow the typing, changes its words in place and hides what it no longer
// needs (SH-39: removing a node ends the browser's undo step). It moves the
// page, so it changes through the layout's `keep`, which holds the reader's
// place.

import { chapterCodes, modulesForCopy } from "../../../lib/desk-sheet-copy.mjs";
import { sheetName } from "../../../lib/desk-sheet-passages.mjs";
import { make, setWords } from "../dom.js";

/** How long after the sheet last changed the notice is worked out again, in ms. */
const NOTICE_WAIT = 500;

/** The paper's drawing and the notice's sentences, loaded together when first wanted. */
const load = () => Promise.all([import("./sheet-copy.js"), import("../../../lib/desk-sheet-leaks.mjs")]);

/**
 * @param {{ foot: HTMLElement, cards: Map<string, { el: HTMLElement }>,
 *   getSheet: () => object | null, getCopy: () => "leader" | "participant",
 *   showing: () => { codes: boolean, answerKey: boolean },
 *   keep?: (work: () => void) => void, shared?: boolean }} options
 *   `foot`, the page's foot, which the key follows; `cards`, the editor's
 *   parts by module id; `showing`, the sheet's row's Show QR codes and Add
 *   answer key; `keep`, the page layout's, for what moves the page from above
 * @returns {{ notice: HTMLElement, draw: () => void, copyChanged: () => void, destroy: () => void }}
 *   `notice` goes on the desk above the page; `draw` brings all three in
 *   line with the sheet; `copyChanged` says the page shows another copy
 */
export function createPagePaper({ foot, cards, getSheet, getCopy, showing, keep = (work) => work(), shared = false }) {
  let gone = false;
  let paper = null; // sheet-copy.js, once loaded
  let leakSentence = null;
  let loading = null;

  /** Whether the paper's code is here; if not, start it coming and draw again once it is. */
  function loaded() {
    if (paper) return true;
    loading ??= load()
      .then(([copyModule, leaks]) => {
        paper = copyModule;
        leakSentence = leaks.leakSentence;
        if (!gone) draw();
      })
      .catch((err) => {
        loading = null;
        console.error("Study: the paper's code didn't load", err);
      });
    return false;
  }

  // ---- the codes ----

  const figures = new Map(); // module id → { el, key }

  /** Each passage that prints a code, by module id: the code, and the copy it prints on when only one does. */
  function wantedCodes(s) {
    const want = new Map();
    if (!showing().codes) return want;
    const [leader, theirs] = ["leader", "participant"].map((c) => new Map(chapterCodes(modulesForCopy(s, c)).map((code) => [code.moduleId, code])));
    for (const id of new Set([...leader.keys(), ...theirs.keys()])) {
      const code = leader.get(id) ?? theirs.get(id);
      const forCopy = leader.has(id) && theirs.has(id) ? null : leader.has(id) ? "leader" : "participant";
      want.set(id, { code, forCopy, key: `${code.url}\n${code.label}` });
    }
    return want;
  }

  function drawCodes(s) {
    const want = wantedCodes(s);
    for (const [id, fig] of figures) {
      if (want.get(id)?.key === fig.key) continue;
      fig.el.remove();
      figures.delete(id);
    }
    if (!want.size || !loaded()) return;
    for (const [id, w] of want) {
      // Under the passage's reference, as the paper puts it under its heading.
      const card = cards.get(id)?.el;
      const ref = card ? [...card.children].find((c) => c.classList.contains("desk-sheet__passage-ref")) : null;
      if (!ref) continue;
      let fig = figures.get(id);
      if (!fig) {
        fig = { el: paper.codeFigure(w.code), key: w.key };
        figures.set(id, fig);
      }
      if ((fig.el.dataset.forCopy ?? null) !== w.forCopy) {
        if (w.forCopy) fig.el.dataset.forCopy = w.forCopy;
        else delete fig.el.dataset.forCopy;
      }
      // A card drawn again holds none, so it goes into the card as it is now.
      if (ref.nextElementSibling !== fig.el) ref.after(fig.el);
    }
  }

  // ---- the answer key ----

  let key = null; // the key's section on the page
  let keyFor = null; // what it was drawn from
  let keySeq = 0;

  async function drawKey(s) {
    const passages = modulesForCopy(s, "participant").filter((m) => m?.type === "passage");
    const wanted = showing().answerKey && passages.some((m) => m.blanks?.length) ? JSON.stringify(passages) : null;
    if (wanted === keyFor) {
      // Its sheet's name follows the title in place (SH-39).
      const name = key?.querySelector(".sheet-copy__key-sheet");
      if (name) setWords(name, sheetName(s));
      return;
    }
    const n = ++keySeq;
    if (!wanted) {
      keyFor = null;
      key?.remove();
      key = null;
      return;
    }
    if (!loaded()) return;
    keyFor = wanted;
    let next = null;
    try {
      const views = await paper.readAll(passages);
      if (n !== keySeq || gone) return;
      next = paper.answerKeySection(getSheet() ?? s, passages, views);
    } catch (err) {
      if (n === keySeq) keyFor = null;
      console.error("Study: the answer key couldn't be drawn", err);
      return;
    }
    // The participant's copy's alone: the leader's shows every answer.
    if (next) next.dataset.forCopy = "participant";
    if (key && next) key.replaceWith(next);
    else if (key) key.remove();
    else if (next) foot.after(next);
    key = next;
  }

  // ---- the "what prints" notice ----

  const notice = make("div", "desk-sheet__about desk-sheet__leaks");
  notice.setAttribute("role", "note");
  notice.hidden = true;
  const noticeBody = make("div", "desk-sheet__leaks-body");
  const noticeHead = make("p", "desk-sheet__about-words desk-sheet__leaks-head");
  const noticeList = make("ul", "desk-sheet__about-words desk-sheet__leaks-list");
  noticeBody.append(noticeHead, noticeList);
  notice.append(noticeBody);
  let found = null; // { sig, sentences } for the participant's copy, as last worked out
  let leaksTimer = null;
  let leaksSeq = 0;

  /** What the notice reads: the participant's copy's title, subtitle, and parts. */
  const leaksSig = (s) => JSON.stringify([s.title ?? "", s.subtitle ?? "", modulesForCopy(s, "participant")]);

  function drawNotice(s, { now = false } = {}) {
    if (shared || getCopy() !== "participant") {
      clearTimeout(leaksTimer);
      leaksTimer = null;
      showNotice([]);
      return;
    }
    if (found?.sig === leaksSig(s)) {
      showNotice(found.sentences);
      return;
    }
    // Shown as last worked out until the sheet holds still.
    if (found) showNotice(found.sentences);
    clearTimeout(leaksTimer);
    leaksTimer = setTimeout(workOutLeaks, now ? 0 : NOTICE_WAIT);
  }

  async function workOutLeaks() {
    leaksTimer = null;
    const s = getSheet();
    if (gone || !s || shared || getCopy() !== "participant") return;
    const sig = leaksSig(s);
    if (found?.sig === sig) return;
    const n = ++leaksSeq;
    // A copy with no blank has nothing to give away, and needs no drawing.
    if (!modulesForCopy(s, "participant").some((m) => m?.type === "passage" && m.blanks?.length)) {
      found = { sig, sentences: [] };
      drawNotice(s);
      return;
    }
    if (!loaded()) return;
    try {
      const article = await paper.renderCopy(s, { copy: "participant", codes: false, answerKey: false });
      const leaks = await paper.copyLeaks(s, article);
      if (n !== leaksSeq || gone) return;
      found = { sig, sentences: leaks.map(leakSentence) };
      drawNotice(getSheet() ?? s);
    } catch (err) {
      // Quiet and best effort, as on /sheets: it never costs the reader the page.
      console.error("Study: the what-prints check didn't finish", err);
    }
  }

  /** The notice's words, changed in place: its lines kept, those not needed hidden. */
  function showNotice(sentences) {
    const show = sentences.length > 0;
    const head = sentences.length === 1 ? "A blank’s words also print elsewhere" : "Some blanks’ words also print elsewhere";
    const items = [...noticeList.children];
    const same =
      notice.hidden === !show &&
      (!show ||
        (noticeHead.textContent === head &&
          items.filter((li) => !li.hidden).length === sentences.length &&
          sentences.every((text, i) => items[i] && !items[i].hidden && items[i].textContent === text)));
    if (same) return;
    keep(() => {
      notice.hidden = !show;
      if (!show) return;
      setWords(noticeHead, head);
      sentences.forEach((text, i) => {
        let li = items[i];
        if (!li) {
          li = make("li");
          noticeList.append(li);
        }
        li.hidden = false;
        setWords(li, text);
      });
      for (const li of items.slice(sentences.length)) li.hidden = true;
    });
  }

  // ---- all three ----

  function draw({ now = false } = {}) {
    const s = getSheet();
    if (gone || !s) return;
    drawCodes(s);
    drawKey(s);
    drawNotice(s, { now });
  }

  return {
    notice,
    draw: () => draw(),
    copyChanged: () => draw({ now: true }),
    destroy() {
      gone = true;
      clearTimeout(leaksTimer);
      leaksTimer = null;
    },
  };
}
