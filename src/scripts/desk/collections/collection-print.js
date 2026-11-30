// src/scripts/desk/collections/collection-print.js
//
// A collection on paper (Featherboa's Phase 11e; SITE-FEATHERBOA-BUILD.md,
// the queue, Q354): "Print…" among a collection's actions in its place
// prints the collection alone, as a sheet's Print… prints its copy
// (sheets/sheet-row.js), never Study's page.
//
// The view is drawn again (collectionView) into a container of its own on
// <body>, `.collection-print`, `aria-hidden`, by a host of its own: the
// pane's readers, so the words a place has read are the ones printed, but a
// fresh view state, so a form left open or a heading being renamed prints
// as it reads, and no ways to act. desk.css ("A collection on paper") lays
// it out off screen while the look is on, and on paper shows it alone,
// leaving out the controls, the order switch, and the rules' lines; every
// passage and pinned footnote prints whole. The look is printLook's
// ("collection"): one desk print at a time, always taken away again. The
// page's running head is the collection's name, cut as a sheet's is
// (`paperHead`), over the credit line across the foot (`printLearnCss`, a
// Learn page's head and foot, since a collection has no address), and the
// credit line ends the paper too, for a browser that draws no page-margin
// boxes, as a chapter's print does (src/scripts/CLAUDE.md, "Printing and
// handouts"). The pane loads this file by import() when Print… is pressed.

import { LIT_CREDIT_LINE } from "../../../lib/lit-credit.mjs";
import { printLearnCss } from "../../../lib/print-head.mjs";
import { paperHead } from "../../../lib/desk-sheet-copy.mjs";
import { collectionName } from "../../../lib/desk-collections.mjs";
import { printLook, printing } from "../print-look.js";
import { paperFonts } from "../print-fonts.js";
import { showNotice } from "../undo-bar.js";
import { make } from "../dom.js";
import { collectionView } from "./collection-view.js";

/** How long a print waits for passages' words still being read. */
const WORDS_PATIENCE_MS = 5000;

const FAILED = "The collection couldn’t be printed. Try again in a moment.";
const GONE = "This collection can’t be printed here. It may have been deleted.";

/**
 * Print collection `id` as `host` (a Collections pane's, collection-pane.js)
 * draws it. Does nothing while another desk print is under way.
 *
 * @param {object} host the view's host (collection-view.js, "The host")
 * @param {string} id
 * @param {{ win?: Window }} [env] for tests
 * @returns {Promise<void>}
 */
export async function printCollection(host, id, env = {}) {
  if (printing()) return;
  let failed = false;
  try {
    const c = (await host.store.all()).find((r) => r?.id === id && r.kind === "collection");
    if (!c) {
      showNotice(GONE);
      return;
    }
    const paper = make("div", "collection-print");
    paper.setAttribute("aria-hidden", "true");
    // Each passage's words, as the paper asks for them, so the print waits for them.
    const words = [];
    const paperHost = {
      ...host,
      root: paper,
      idSuffix: "print",
      headingTag: "h1",
      headingClass: "collection-print__title",
      print: false,
      goHere: null,
      openWords: new Set(),
      passageText(where) {
        const read = host.passageText(where);
        words.push(read);
        return read;
      },
      viewState: () => ({ adding: false, typed: "", heading: false, headingText: "", editing: null }),
      refresh: async () => {},
      open: () => {},
      toList: () => {},
    };
    await printLook(
      "collection",
      {
        what: "printing a collection",
        build: async () => {
          try {
            const { nodes } = await collectionView(paperHost, id);
            paper.append(...nodes, make("p", "collection-print__credit", LIT_CREDIT_LINE));
            // Its title would tell the undo bar the collection is on the screen (E205).
            for (const shown of paper.querySelectorAll("[data-collection-shown]")) delete shown.dataset.collectionShown;
            document.body.append(paper);
            // The name across the head and the credit line across the foot, last in
            // the head, so they win over the page's own for this one print.
            const page = make("style");
            page.setAttribute("data-collection-print-page", "");
            page.textContent = printLearnCss({ title: paperHead(collectionName(c)), address: "" });
            document.head.append(page);
            return {
              undo() {
                paper.remove();
                page.remove();
              },
            };
          } catch (err) {
            failed = true;
            throw err;
          }
        },
        // The copy is laid out (off screen) once the look is on, so its faces
        // start loading while its words, already read in the place, settle.
        ready: async () => {
          const patience = new Promise((resolve) => setTimeout(resolve, WORDS_PATIENCE_MS));
          await Promise.race([Promise.allSettled(words), patience]);
          void paper.offsetHeight;
          await paperFonts(paper.textContent ?? "");
        },
      },
      env,
    );
  } catch (err) {
    failed = true;
    console.error("Study: couldn’t print the collection", err);
  }
  if (failed) showNotice(FAILED);
}
