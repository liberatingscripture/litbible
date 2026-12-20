// src/scripts/desk/tab-greek.js
//
// Study's Greek tab (STUDY-DESK.md, "Decisions", 2026-10-08; phase 1f; its
// card from Featherboa's Phase 12, SITE-FEATHERBOA.md, "The Greek"), on
// published chapters and on drafts: the SBL Greek New Testament for a
// chapter, with the chosen word's card docked at the tab's foot.
//
// The Greek scrolls on its own and never follows the page (BVJ: each text
// scrolls on its own). A "Go to verse N" button names the verse at the page's
// reading line and takes the Greek there; the tab first opens at the verse in
// the address, or the one being read. Nothing here scrolls the PAGE: the text
// is moved by setting its scroller's scrollTop, never by scrollIntoView.
//
// A word is a button, but only one is a tab stop (the roving word, the
// selected one or else the first of the verse in view): Left and Right step by
// word, Home and End go to the chapter's ends, Up and Down to the previous or
// next verse. Moving selects, which fills the card. The card is announced
// through one polite live region holding the word and its parsing.
//
// The card (GK-08 to GK-18, as Q490 laid it out, BVJ, 2026-12-07): a strip
// that stays at its top while it scrolls, holding the word, "Find this word"
// and "Add note," and Close, the two folding into a More beside the word
// where they don't fit (three panes); under it the dictionary form and that
// form's transliteration in the glossary's style
// (src/lib/greek-translit.mjs), its Strong's number, and how often it comes
// in the chapter, the word, form, and number links to their searches; the
// parsing as a plain line; In the LIT here; then the Dictionary, its two
// lexicons a row of choices beside its name, each sense leading with its
// glosses, and the caveat after the first meaning. Find this word's four
// searches open in a Search tab right after this one, a later search
// reusing it (`lit:desk-search` with `after`, GK-19), so the text stays
// where it is: GK-21 ended E219's results in its place, and greek-find.js
// with them.
//
// The files are public/greek/ (greek-data.js). Nothing here adds to or
// changes the scripture on the page.
//
// A note can start here (4k; BVJ, 2026-11-23): "Add note," in words since
// GK-23, for a note on the verse with the chosen word, or with the selected
// Greek while a run of it is selected; a selection also gets a small menu
// beside it with that one choice. Each opens the ordinary note editor for a
// note on the LIT's whole verse or verses, its body opening with the Greek
// in quotes (src/lib/desk-note-from-greek.mjs). Only where the chapter has
// LIT text and the browser keeps a notebook (`onAddNote`).
//
// A draft chapter has no LIT verses for a note to hang on, so it takes none,
// but it doesn't hide the way in (E232; BVJ, 2026-11-27; GK-25, GK-26): the
// caller hands `noteUnavailable`, the reason, and the button and the menu
// show as they would on a published chapter, unavailable. The button is
// `aria-disabled` (it keeps its tab stop), with the reason in words under it
// as its description; the menu's line carries the reason beside it, and the
// menu is described by it (`describeUnavailable`). Pressing either does
// nothing. Where the browser keeps no notebook, nothing shows, as before.

import { describeParse } from "../../lib/greek-parse.mjs";
import { plainTextOf } from "../../lib/desk-greek-text.mjs";
import { GREEK_LICENSE_HREF, SOURCES } from "../../lib/greek-credits.mjs";
import { parsingQuery } from "../../lib/greek-detect.mjs";
import { glossaryTranslit } from "../../lib/greek-translit.mjs";
import { icon, iconNode } from "../../lib/icons.mjs";
import {
  W, borrowedFor, firstWordOf, flattenWords, indexOfWord, joinAnd, moveFrom, nearestVerse, noteVerseFor, orderSenses,
  langRuns, renderingsIn, splitSigns, termsForLemma, versesOf, wordStrong,
} from "../../lib/desk-greek.mjs";
import { verseAtReadingLine } from "../last-read.js";
import { setTip } from "../tip.js";
import {
  MAX_SPLIT,
  MIN_SPLIT,
  SPLIT_STEP,
  clampSplit,
  forgetsSplit,
  splitFromPointer,
} from "../../lib/desk-greek-split.mjs";
import { WIDTHS_EVENT, keepGreekSplit, keptGreekSplit } from "./widths.js";
import { wireLine } from "./line-menu.js";
import {
  getLexicon, loadChapterGreek, loadLsjEntries, loadStepEntries, loadUbsEntry, setLexicon,
} from "./greek-data.js";
import { chosenMark, follow, make } from "./dom.js";
import { floatMenu } from "./study-tabs.js";
import { pageTextBox } from "./page.js";
import { describeUnavailable } from "./menu-reasons.js";
import { DRAFT_NOTE_REASON, greekNoteLabel, greekVerses, noteFromGreek } from "../../lib/desk-note-from-greek.mjs";

// Why a note can't start here, by the key a caller passes as `noteUnavailable`.
const NOTE_UNAVAILABLE = { draft: DRAFT_NOTE_REASON };

// The editions SBL's notes compare the SBLGNT with.
const EDITIONS = [
  ["WH", "Westcott–Hort"],
  ["Treg", "Tregelles"],
  ["NA28", "Nestle–Aland, 28th edition"],
  ["RP", "Robinson–Pierpont"],
  ["NIV", "the Greek text behind the NIV"],
];

const BORROWED = {
  "macula-sblgnt": {
    note: "John 7:53–8:11: SBL added this passage to the SBLGNT in its 2023 data, in double brackets. Parsing from MACULA Greek.",
    from: "Parsing for this passage is from MACULA Greek.",
  },
  "sblgnt-apparatus+macula-nestle1904": {
    note: "Romans 16:25–27: not in the SBLGNT text. The Greek is the reading its apparatus prints (Westcott–Hort, Tregelles, NA28), parsed from MACULA Greek’s Nestle 1904.",
    from: "This Greek is the reading the SBLGNT’s apparatus prints. Parsing is from MACULA Greek’s Nestle 1904.",
  },
};

// The sources and their licenses are src/lib/greek-credits.mjs, which the
// search results' credit line shares (BA46).

// How long an apparatus entry stays lit after a sign takes the reader to it.
const LIT_MS = 1800;

// How long the chapter may take before the status offers Try again (E133).
// A chapter's file is about 15 KB compressed and usually arrives in well under
// a second, so this is time enough for a slow connection, not a fast one.
const SLOW_LOAD_MS = 8000;

/**
 * Text into `into` with the Greek and Hebrew in it marked by `lang`, so a
 * screen reader voices a quoted word as the language it is (GK-2).
 */
function appendLang(into, text) {
  for (const run of langRuns(text)) {
    if (!run.lang) {
      into.append(document.createTextNode(run.text));
    } else {
      const s = make("span", null, run.text);
      s.lang = run.lang;
      into.append(s);
    }
  }
}

/**
 * Lexicon HTML into `to`, keeping only what the build is meant to leave in it
 * (b, i, br, span.lex-ref and abbr[title]) and dropping the rest, text kept.
 * The build already sanitizes; this is the second lock. A template's content
 * is inert, so nothing in the markup runs or loads while it's read.
 */
function sanitizeInto(to, html) {
  const t = document.createElement("template");
  t.innerHTML = String(html ?? "");
  const walk = (from, into) => {
    for (const n of from.childNodes) {
      if (n.nodeType === 3) {
        appendLang(into, n.nodeValue);
      } else if (n.nodeType === 1) {
        const tag = n.tagName;
        if (tag === "SCRIPT" || tag === "STYLE") continue;
        if (tag === "B" || tag === "I") {
          const e = document.createElement(tag.toLowerCase());
          walk(n, e);
          into.append(e);
        } else if (tag === "BR") {
          into.append(document.createElement("br"));
        } else if (tag === "SPAN" && n.classList.contains("lex-ref")) {
          const e = make("span", "lex-ref");
          walk(n, e);
          into.append(e);
        } else if (tag === "ABBR") {
          const e = document.createElement("abbr");
          const title = n.getAttribute("title");
          if (title) e.setAttribute("title", title);
          walk(n, e);
          into.append(e);
        } else {
          walk(n, into);
        }
      }
    }
  };
  walk(t.content, to);
}

/**
 * A button that writes out the sources a lexicon entry names, which are the
 * `title` of its abbreviations and so reach only a mouse's hover. Pressed,
 * each is set in brackets after its abbreviation; pressed again, they go.
 * Null where the entry cites none (GK-12).
 */
function sourcesToggle(body) {
  if (!body.querySelector("abbr[title]")) return null;
  // Its own class: "desk-greek__sources" is the credit block's, and a button
  // given it was drawn as a pill around the licence (GK3-1). The label stays
  // fixed and the state is aria-pressed alone; a label that also flips to
  // "Hide sources" read as "Hide sources, pressed" (GK3-8).
  const b = make("button", "kit-btn kit-btn--tinted desk-greek__show-sources", "Show sources");
  b.type = "button";
  b.setAttribute("aria-pressed", "false");
  b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(on));
    body.querySelectorAll(".lex-cite").forEach((c) => c.remove());
    if (!on) return;
    for (const a of body.querySelectorAll("abbr[title]")) {
      // Many titles hold Greek (28,920 of 76,389), so they go through the
      // same language marking as the entry's own text (GK-2).
      const c = make("span", "lex-cite");
      appendLang(c, ` [${a.getAttribute("title")}]`);
      a.after(c);
    }
  });
  return b;
}

/** The page's glossary terms, or null (the lens data is absent on some chapters). */
function readTermData() {
  try {
    return JSON.parse(document.getElementById("term-lens-data")?.textContent || "null");
  } catch (_) {
    return null;
  }
}

/**
 * @param {{ here: { bookKey: string, chapter: number, label: string },
 *   visible: () => boolean }} options
 *   On Study (desk-panes.js) the chapter isn't the page's: `source` gives
 *   the chapter's key terms from its fetched page (chapter-page.js);
 *   `startVerse` is where it opens; `idSuffix` keeps two panes' ids apart; `tabId` is the
 *   tab's own id, after which the card's searches open their Search tab
 *   (GK-19); and `onTopVerse` hears the verse at the Greek's top whenever
 *   the reader's scrolling changes it, which is how the Greek leads back
 *   (D9, the 1g answer). There is no "Go to verse" button then: the pane is
 *   moved with `goToVerse`.
 *
 *   `onAddNote` opens the note editor for a note from the Greek (4k). Without
 *   it, `noteUnavailable` ("draft": a draft chapter where the browser keeps a
 *   notebook) shows the way in anyway, unavailable, with its reason (E232). A
 *   key, not the sentence, so the shell's panel.js needn't import the Greek's
 *   helpers to pass it.
 * @returns {{ el: HTMLElement, render: () => Promise<void>,
 *   selectWord: (verse: number, t: number, opts?: { focus?: boolean }) => Promise<boolean>,
 *   goToVerse: (verse: number) => Promise<number | null>,
 *   verseFor: (verse: number) => number | null, settle: () => void,
 *   destroy: () => void }}
 */
export function createGreekTab({
  here, visible, source = null, startVerse = null, idSuffix = "", tabId = null, onTopVerse = null,
  slowAfter = SLOW_LOAD_MS, onAddNote = null, noteUnavailable = null,
}) {
  // Why a note can't be added here, or null where one can (or none is offered).
  const noteWhy = onAddNote ? null : NOTE_UNAVAILABLE[noteUnavailable] ?? null;
  const markers = source ? [] : Array.from(pageTextBox()?.querySelectorAll('sup.vn[id^="v"]') ?? []);
  const termData = source ? source.termData : readTermData();

  const el = make("div", "desk-greek");
  el.innerHTML = `
    <div class="desk-greek__head">
      <h3 class="desk-greek__title sr-only" id="deskGreekTitle${idSuffix}"></h3>
      <button type="button" class="kit-btn kit-btn--plain desk-greek__goto" hidden></button>
    </div>
    <div class="desk-greek__scroller"></div>
    <div class="desk-greek__split" role="separator" aria-orientation="horizontal" aria-label="Resize the Greek and the entry" tabindex="0"><span class="desk-greek__split-grip" aria-hidden="true"></span></div>
    <section class="desk-greek__details" aria-label="Word details">
      <div class="sr-only desk-greek__announce" aria-live="polite" aria-atomic="true"></div>
      <p class="desk-greek__hint"></p>
      <div class="desk-greek__top" hidden>
        <div class="desk-greek__bar">
          <h4 class="desk-greek__word" lang="grc"></h4>
          <div class="desk-greek__actions" hidden>
            <button type="button" class="kit-btn kit-btn--tinted desk-greek__find" aria-haspopup="menu" aria-expanded="false" hidden>Find this word${icon("down")}</button>
          </div>
          <button type="button" class="kit-icon desk-greek__fold" aria-label="More for this word" aria-haspopup="menu" aria-expanded="false" hidden>${icon("more")}</button>
          <button type="button" class="kit-icon desk-greek__close" aria-label="Close the word’s details" hidden>${icon("close")}</button>
        </div>
      </div>
      <div class="desk-greek__more" hidden>
        <p class="desk-greek__lemma"></p>
        <p class="desk-greek__form"></p>
        <span id="deskGreekFindForm${idSuffix}" hidden>Find this form</span>
        <span id="deskGreekFindLemma${idSuffix}" hidden>Find every form</span>
        <span id="deskGreekFindStrong${idSuffix}" hidden>Find this Strong’s number</span>
        <p class="desk-greek__from" hidden></p>
        <dl class="desk-greek__rows" hidden>
          <div class="desk-greek__row"><dt class="desk-greek__label">In the LIT here</dt><dd class="desk-greek__lit"></dd></div>
        </dl>
        <p class="desk-greek__appline" hidden></p>
      </div>
      <section class="desk-greek__dict" aria-labelledby="deskGreekDict${idSuffix}" hidden>
        <div class="desk-greek__dict-bar">
          <h5 class="desk-greek__dict-head" id="deskGreekDict${idSuffix}">Dictionary</h5>
          <div class="kit-choices kit-segments desk-greek__switch" role="radiogroup" aria-labelledby="deskGreekDict${idSuffix}"></div>
        </div>
        <div class="desk-greek__lex"></div>
        <p class="desk-greek__caveat">A lexicon and the LIT can differ. The LIT’s footnotes give its reasons.</p>
      </section>
    </section>`;

  const title = el.querySelector(".desk-greek__title");
  const goto = el.querySelector(".desk-greek__goto");
  const scroller = el.querySelector(".desk-greek__scroller");
  const details = el.querySelector(".desk-greek__details");
  const splitter = el.querySelector(".desk-greek__split");
  const top = el.querySelector(".desk-greek__top");
  const bar = el.querySelector(".desk-greek__bar");
  const wordHead = el.querySelector(".desk-greek__word");
  const lemmaLine = el.querySelector(".desk-greek__lemma");
  const closeWord = el.querySelector(".desk-greek__close");
  const foldButton = el.querySelector(".desk-greek__fold");
  const hint = el.querySelector(".desk-greek__hint");
  const more = el.querySelector(".desk-greek__more");
  const fromLine = el.querySelector(".desk-greek__from");
  const formBox = el.querySelector(".desk-greek__form");
  const litRows = el.querySelector(".desk-greek__rows");
  const litBox = el.querySelector(".desk-greek__lit");
  const appLine = el.querySelector(".desk-greek__appline");
  const actions = el.querySelector(".desk-greek__actions");
  const findButton = el.querySelector(".desk-greek__find");
  const dict = el.querySelector(".desk-greek__dict");
  const lexSwitch = el.querySelector(".desk-greek__switch");
  const lexBox = el.querySelector(".desk-greek__lex");
  const caveat = el.querySelector(".desk-greek__caveat");
  const announce = el.querySelector(".desk-greek__announce");
  // Icons alone, so each one's name is also its tooltip (tip.js), never a title.
  setTip(closeWord, "Close the word’s details");
  setTip(foldButton, "More for this word");
  // "Add note" (4k; GK-23), shown only while there is Greek to put in one,
  // its name saying which verse and from what (greekNoteLabel). On a draft
  // it shows all the same, unavailable, with its reason in words under the
  // strip's row as its description (E232, GK-25; Q490).
  const addButton = onAddNote || noteWhy ? make("button", "kit-btn kit-btn--tinted desk-greek__add") : null;
  const addWhy = addButton && noteWhy ? make("p", "desk-greek__why", noteWhy) : null;
  if (addButton) {
    addButton.type = "button";
    addButton.hidden = true;
    addButton.append(iconNode("note"), "Add note");
    actions.append(addButton);
  }
  if (addWhy) {
    addWhy.id = `deskGreekNoteWhy${idSuffix}`;
    addWhy.hidden = true;
    top.append(addWhy);
    addButton.setAttribute("aria-disabled", "true");
    addButton.setAttribute("aria-describedby", addWhy.id);
  }
  const NO_WORD = "Select a word to see its dictionary entry. Left and Right move between words; Up and Down move between verses.";
  title.textContent = `${here.label} in Greek`;

  // The Dictionary's two lexicons, a row of choices (GK-14) drawn as the
  // Display tray's are (Q398): the kit's radios, one Tab stop, the arrows,
  // Home and End moving among them.
  const LEXICONS = [["ubs", "UBS dictionary"], ["step", "STEPBible"]];
  const lexRadios = LEXICONS.map(([value, name]) => {
    const radio = make("button", "kit-tab desk-greek__lexicon", name);
    radio.type = "button";
    radio.prepend(chosenMark());
    radio.dataset.lexicon = value;
    radio.setAttribute("role", "radio");
    radio.addEventListener("click", () => pickLexicon(value));
    return radio;
  });
  lexSwitch.append(...lexRadios);
  /** The choices say which lexicon is chosen (another tab may have changed it). */
  function markLexicon() {
    const which = getLexicon();
    for (const radio of lexRadios) {
      const on = radio.dataset.lexicon === which;
      radio.setAttribute("aria-checked", String(on));
      radio.tabIndex = on ? 0 : -1;
    }
  }
  function pickLexicon(value) {
    if (value === getLexicon()) return;
    setLexicon(value);
    markLexicon();
    renderLexicon();
  }
  lexSwitch.addEventListener("keydown", (e) => {
    const at = lexRadios.indexOf(document.activeElement);
    if (at < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const to = step ? at + step : { Home: 0, End: lexRadios.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = lexRadios[(to + lexRadios.length) % lexRadios.length];
    pickLexicon(next.dataset.lexicon);
    next.focus();
  });
  markLexicon();

  let data = null;
  let flat = [];
  let verses = [];
  let buttons = []; // flat index -> its button
  const verseMarks = new Map(); // verse -> its number in the text
  let selected = null;
  let selKin = []; // the other words of the selected word's lemma, tinted green
  let rover = 0;
  let pending = null; // a verse to scroll to once the tab has a size
  let loading = null;
  let lexSeq = 0;
  let lexTimer = 0; // the pause before a selected word's lexicon is asked for
  const LEXICON_PAUSE = 150; // ms
  let toldTop = null; // the verse last told to onTopVerse (or moved to)

  /* ── Searching from the card ───────────────────────────────────── */

  /**
   * A search of the Greek the card starts (GK-18, GK-19): Study opens it in
   * a Search tab right after this one, or reuses the Search tab there, with
   * the search in its field, where the builder reads it (GK-40). True when
   * Study took it.
   */
  function searchGreek({ q, exact = false, prefer = null }) {
    const ev = new CustomEvent("lit:desk-search", {
      cancelable: true,
      detail: { q, tab: "greek", exact, prefer, after: tabId },
    });
    document.dispatchEvent(ev);
    return ev.defaultPrevented;
  }

  /**
   * A link that runs one of the card's searches in a Search tab; a modified
   * click opens the same search on /search, where "=" is a form alone.
   */
  function searchLink(cls, text, ask) {
    const a = make("a", cls, text);
    a.href = `/search/?q=${encodeURIComponent(ask.exact ? `=${ask.q}` : ask.q)}&mode=greek`;
    a.addEventListener("click", (e) =>
      follow(e, () => {
        if (!searchGreek(ask)) window.location.assign(a.href);
      }),
    );
    return a;
  }

  /** What a top row's link finds, as its tooltip and its description (Q458). */
  function saysWhat(a, what) {
    const hint = el.querySelector(`#deskGreekFind${what}${idSuffix}`);
    a.setAttribute("aria-describedby", hint.id);
    setTip(a, hint.textContent);
    return a;
  }

  /**
   * "Find this word"'s four searches, today's (BVJ, 2026-10-13 and 14):
   * this form, every form of its dictionary form, its Strong's number (the
   * word's own, which is its lemma's unless MACULA tags this word otherwise:
   * ἦν is G2258 under εἰμί, GK8-1), and words parsed the same. A word
   * without one of them has that many fewer (GK-41: never a fifth).
   */
  function findLines(i) {
    const { w } = flat[i];
    const lemma = lemmaOf(w);
    const lemmaForm = lemma?.[0] ?? null;
    const form = w[W.text].replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
    const strong = lemma ? wordStrong(w, lemma[1]) : null;
    const parsed = parsingQuery(w[W.pos], w[W.parse]);
    const lines = [];
    if (form) lines.push({ label: `This form, ${form}`, key: "form", ask: { q: form, exact: true, prefer: lemmaForm } });
    if (lemmaForm) lines.push({ label: `Every form of ${lemmaForm}`, key: "lemma", ask: { q: lemmaForm, prefer: lemmaForm } });
    if (strong) lines.push({ label: `Strong’s ${strong}`, key: "strong", ask: { q: strong, prefer: lemmaForm } });
    if (parsed) lines.push({ label: "Words parsed the same", key: "parsing", ask: { q: parsed } });
    return lines;
  }

  /** Find this word's lines, each running its search. */
  function findMenuLines() {
    return findLines(selected).map(({ label, key, ask }) => ({
      label,
      key,
      run: () => {
        // Focus goes on to the Search tab's field.
        closeFind();
        searchGreek(ask);
      },
    }));
  }

  // The card's two menus, Find this word and, where its buttons fold, More
  // (Q490), open and closed as the sidebar's are (sidebar.js): a press
  // outside, a scroll outside it, a resize, or focus leaving it closes it.
  let findOpen = null; // { m, button } while one is open
  function closeFind({ refocus = false } = {}) {
    if (!findOpen) return;
    const { m, button } = findOpen;
    // Emptied first: removing the menu blurs its focused line, whose
    // focusout would close it again.
    findOpen = null;
    m.destroy();
    button.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", findOutside, true);
    document.removeEventListener("scroll", findScroll, true);
    window.removeEventListener("resize", findResize);
    if (refocus) button.focus();
  }
  const findOutside = (e) => {
    if (findOpen && !findOpen.m.el.contains(e.target) && !findOpen.button.contains(e.target)) closeFind();
  };
  const findScroll = (e) => {
    if (findOpen && !findOpen.m.el.contains(e.target)) closeFind();
  };
  const findResize = () => closeFind();

  /** Opens `lines` under `button`, or closes the menu it already has open. */
  function openCardMenu(button, label, lines) {
    if (findOpen) {
      const again = findOpen.button === button;
      closeFind();
      if (again) return;
    }
    if (!lines.length) return;
    const m = floatMenu({
      button,
      label,
      lines,
      align: button === findButton ? "start" : "end",
      onClose: ({ refocus }) => closeFind({ refocus }),
    });
    // Each line's Greek is marked as Greek, so a screen reader voices it so (GK-2).
    for (const b of m.items) {
      const words = b.querySelector(".desk-tabmenu__label");
      if (!words) continue;
      const text = words.textContent;
      words.replaceChildren();
      appendLang(words, text);
    }
    findOpen = { m, button };
    button.setAttribute("aria-expanded", "true");
    m.el.addEventListener("focusout", (e) => {
      const to = e.relatedTarget;
      if (to instanceof Node && !m.el.contains(to) && to !== button) closeFind();
    });
    document.addEventListener("pointerdown", findOutside, true);
    document.addEventListener("scroll", findScroll, true);
    window.addEventListener("resize", findResize);
    m.first()?.focus();
  }

  findButton.addEventListener("click", () => {
    if (selected == null && !findOpen) return;
    openCardMenu(findButton, "Find this word", selected == null ? [] : findMenuLines());
  });

  // More, where the two buttons fold (Q490): Find this word's searches, then
  // Add note under a rule, unavailable with its reason on a draft. The note's
  // choice is read as the menu opens, before focus moves into it.
  foldButton.addEventListener("mousedown", (e) => e.preventDefault()); // keeps a selection of the Greek
  foldButton.addEventListener("click", () => {
    const lines = selected == null ? [] : findMenuLines();
    const choice = addButton && !addButton.hidden ? noteChoice() : null;
    const span = choice && greekVerses(choice.words);
    if (span) {
      if (lines.length) lines.push({ rule: true });
      lines.push({
        label: "Add note",
        key: "note",
        name: greekNoteLabel(span, choice.from),
        disabled: Boolean(noteWhy),
        hint: noteWhy ?? undefined,
        run: () => {
          closeFind();
          addNote(foldButton, choice);
        },
      });
    }
    openCardMenu(foldButton, "More for this word", lines);
  });

  /* ── Loading ───────────────────────────────────────────────────── */

  function showStatus(message, retry) {
    const box = make("div", "desk-greek__status");
    box.setAttribute("role", "status");
    box.append(make("p", null, message));
    if (retry) {
      const b = make("button", "kit-btn kit-btn--tinted desk-greek__retry", "Try again");
      b.type = "button";
      b.addEventListener("click", () => { ensure(true); });
      box.append(b);
    }
    scroller.replaceChildren(box);
  }

  let destroyed = false; // taken down (destroy, below)

  // A request that stalls (E133) would leave "Loading the Greek…" up until the
  // browser gives up on it, which can be minutes. After `slowAfter` the status
  // says so and offers Try again, which starts a fresh request beside the
  // stalled one; whichever brings the chapter first draws it, and every caller
  // waiting on `loading` hears that one answer.
  let tries = 0; // the newest request; only it may report a failure
  let slowTimer = 0;
  let finishLoading = null; // resolves `loading`

  /**
   * Load and draw the chapter once; resolves true when the Greek is on the tab.
   * `fresh` (Try again) asks again even while a request is pending.
   */
  function ensure(fresh = false) {
    if (data) return Promise.resolve(true);
    if (loading && !fresh) return loading;
    if (!loading) loading = new Promise((resolve) => { finishLoading = resolve; });
    const mine = ++tries;
    showStatus("Loading the Greek…");
    window.clearTimeout(slowTimer);
    slowTimer = window.setTimeout(() => {
      if (mine === tries && finishLoading && !destroyed) {
        showStatus("Still loading the Greek. The connection may be slow.", true);
      }
    }, slowAfter);
    loadChapterGreek(here.bookKey, here.chapter, { fresh })
      .then(
        // A file in a format this code doesn't read would throw in build() and
        // leave "Loading" up for good; it counts as a failure instead (GK-14).
        (d) => (d?.format === 1 && Array.isArray(d.paragraphs) ? d : null),
        () => null,
      )
      .then((d) => {
        if (!finishLoading) return; // another request already answered
        if (!d && mine !== tries) return; // a newer request is still going
        window.clearTimeout(slowTimer);
        const finish = finishLoading;
        finishLoading = null;
        loading = null;
        if (!d) {
          showStatus("The Greek couldn’t be loaded.", true);
          finish(false);
          return;
        }
        data = d;
        // A tab taken down while its chapter loaded is never built (BA115).
        if (!destroyed) build();
        finish(true);
      });
    return loading;
  }

  /* ── The text ──────────────────────────────────────────────────── */

  /** Text with its text-critical signs as buttons (pre and post of a word). */
  function appendWithSigns(p, text, verse) {
    for (const piece of splitSigns(text)) {
      if (!piece.sign) {
        p.append(document.createTextNode(piece.text));
        continue;
      }
      // A span acting as a button, as the words are (see build).
      const b = make("span", "desk-greek__sign", piece.text);
      b.setAttribute("role", "button");
      b.tabIndex = -1;
      b.dataset.verse = String(verse);
      b.setAttribute("aria-label", `Apparatus note on verse ${verse}`);
      p.append(b);
    }
  }

  let resizes = null; // the scroller's ResizeObserver, once built
  function build() {
    flat = flattenWords(data.paragraphs);
    verses = versesOf(flat);
    buttons = [];
    selKin = [];
    verseMarks.clear();
    const frag = document.createDocumentFragment();

    if (data.title) {
      const h = make("h4", "desk-greek__book", data.title);
      h.lang = "grc";
      frag.append(h);
    }

    const noted = new Set();
    let i = 0;
    let last = null;
    for (const words of data.paragraphs) {
      // A borrowed passage says so above its first paragraph.
      const first = words[0]?.[W.verse];
      const range = first == null ? null : borrowedFor(data.borrowed, first);
      if (range && !noted.has(range)) {
        noted.add(range);
        const note = BORROWED[range[2]]?.note ?? `Verses ${range[0]}–${range[1]} are not in the SBLGNT text; their source is ${range[2]}.`;
        frag.append(make("p", "desk-greek__borrowed", note));
      }
      // The language is on each word, not the paragraph: the "Verse" labels and
      // the signs' names are English and sit among the words (GK-11).
      const p = make("p", "desk-greek__p");
      for (const w of words) {
        const verse = w[W.verse];
        if (verse !== last) {
          last = verse;
          const vn = make("sup", "desk-greek__vn");
          vn.dataset.vn = String(verse);
          vn.append(make("span", "sr-only", "Verse "), String(verse));
          verseMarks.set(verse, vn);
          // A narrow no-break space after the number rather than a margin: a
          // selection's highlight covers a character but not a margin, which
          // left a seam beside every verse number, and the number never ends
          // a line apart from its first word.
          p.append(vn, "\u202F");
        }
        appendWithSigns(p, w[W.pre], verse);
        // A span acting as a button, never a <button>: a browser lays every
        // <button> out as a box of its own, which left a seam in a selection's
        // highlight between each word (BVJ, 2026-11-23). Enter and Space are
        // the scroller's keydown's to give it.
        const b = make("span", "desk-greek__w", w[W.text]);
        b.lang = "grc";
        b.setAttribute("role", "button");
        b.tabIndex = -1;
        b.dataset.i = String(i);
        b.setAttribute("aria-pressed", "false");
        buttons.push(b);
        p.append(b);
        appendWithSigns(p, w[W.post], verse);
        i++;
      }
      frag.append(p);
    }

    frag.append(apparatusSection(), sourcesSection());
    scroller.replaceChildren(frag);

    rover = 0;
    if (buttons[0]) buttons[0].tabIndex = 0;
    clearCard();
    updateNote();

    window.addEventListener("scroll", queueGoto, { passive: true });
    scroller.addEventListener("scroll", queueGoto, { passive: true });
    if (typeof ResizeObserver === "function") {
      resizes = new ResizeObserver(() => {
        if (pending != null && scroller.clientHeight > 0) {
          const v = pending;
          pending = null;
          scrollToVerse(v);
        }
        queueGoto();
      });
      resizes.observe(scroller);
    }

    openAtReading();
  }

  function apparatusSection() {
    const sec = make("section", "desk-greek__app");
    sec.setAttribute("aria-labelledby", `deskGreekAppTitle${idSuffix}`);
    const h = make("h4", "desk-greek__subhead", "Apparatus");
    h.id = `deskGreekAppTitle${idSuffix}`;
    sec.append(h);
    const key = make("dl", "desk-greek__key");
    for (const [abbr, name] of EDITIONS) key.append(make("dt", null, abbr), make("dd", null, name));
    sec.append(
      make("p", "desk-greek__app-intro", "The signs in the text mark where the SBLGNT’s notes compare its reading with these editions:"),
      key,
    );
    const list = make("ol", "desk-greek__app-list");
    for (const [verse, notes] of data.apparatus ?? []) {
      const li = make("li", "desk-greek__app-item");
      li.tabIndex = -1;
      li.dataset.appVerse = String(verse);
      li.append(make("span", "desk-greek__app-ref", `${here.chapter}:${verse}`));
      const body = make("span", "desk-greek__app-notes");
      // A note opens with its own verse ("8:1 " or "13 "), which the label
      // already says; only that is dropped.
      const lead = new RegExp(`^(?:${here.chapter}:)?${verse}\\s+`);
      // The note is mostly Latin sigla (WH, Treg, NA28, RP), so only its Greek
      // runs are marked, through appendLang (GK8-3).
      for (const note of notes) {
        const n = make("span", "desk-greek__app-note");
        appendLang(n, note.replace(lead, ""));
        body.append(n);
      }
      li.append(body);
      const back = make("button", "kit-btn kit-btn--plain desk-greek__back", "Back to the text");
      back.type = "button";
      back.setAttribute("aria-label", `Back to verse ${verse} in the text`);
      back.addEventListener("click", () => backToText(verse));
      li.append(back);
      list.append(li);
    }
    if (list.children.length) sec.append(list);
    else sec.append(make("p", "desk-greek__app-intro", "The SBLGNT prints no notes on this chapter."));
    return sec;
  }

  function sourcesSection() {
    const sec = make("section", "desk-greek__sources");
    sec.setAttribute("aria-labelledby", `deskGreekSourcesTitle${idSuffix}`);
    const h = make("h4", "desk-greek__subhead", "Sources and licenses");
    h.id = `deskGreekSourcesTitle${idSuffix}`;
    const ul = make("ul", "desk-greek__sources-list");
    for (const [label, href] of SOURCES) {
      const li = make("li");
      li.append(externalLink(label, href));
      ul.append(li);
    }
    const share = make("p", "desk-greek__sources-note");
    const license = make("a", null, "the license note");
    license.href = GREEK_LICENSE_HREF;
    share.append("The Greek text files are shared under CC BY-SA 4.0, the lexicons under their own licenses. See ", license, ".");
    sec.append(h, ul, share);
    return sec;
  }

  function externalLink(label, href) {
    const a = make("a", null, label);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }

  /* ── Where the text is ─────────────────────────────────────────── */

  /** Move the Greek (and only the Greek) so `target` shows; the page never moves. */
  function bringIntoView(target) {
    if (!scroller.clientHeight) return;
    const s = scroller.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const pad = 12;
    if (r.top < s.top + pad) scroller.scrollTop += r.top - s.top - pad;
    else if (r.bottom > s.bottom - pad) scroller.scrollTop += r.bottom - s.bottom + pad;
  }

  /** Put a verse's number at the top of the Greek. */
  function scrollToVerse(verse) {
    const mark = verseMarks.get(verse);
    if (!mark) return;
    if (!scroller.clientHeight) {
      pending = verse;
      return;
    }
    if (verse === verses[0]) {
      scroller.scrollTop = 0;
    } else {
      const s = scroller.getBoundingClientRect();
      scroller.scrollTop += mark.getBoundingClientRect().top - s.top - 6;
    }
    queueGoto();
  }

  // On Study there is no page to read along with: the pane is moved instead.
  const pageVerse = () => (source ? null : verseAtReadingLine(markers, (id) => Number(id.slice(1)) || null));

  /** Where the tab first opens: the address's verse, or the one being read. */
  function openAtReading() {
    const m = source ? null : /^#v(\d+)/.exec(window.location.hash);
    const fromHash = m ? Number(m[1]) : null;
    // A verse the Greek lacks (Matthew 17:21) opens at the nearest one.
    const at = nearestVerse(verses, startVerse) ?? nearestVerse(verses, fromHash)
      ?? nearestVerse(verses, pageVerse()) ?? verses[0];
    if (at == null) return;
    // Opening at a verse isn't the reader scrolling there.
    toldTop = at;
    setRover(firstWordOf(flat, at));
    scrollToVerse(at);
  }

  /** The verse whose number is the last at or above the Greek's top edge. */
  function topVerse() {
    const top = scroller.getBoundingClientRect().top + 24;
    let found = verses[0];
    for (const v of verses) {
      if (verseMarks.get(v).getBoundingClientRect().top > top) break;
      found = v;
    }
    return found;
  }

  let queued = false;
  function queueGoto() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      updateGoto();
    });
  }

  /** "Go to verse N": the page's verse, unless the Greek already shows it near its top. */
  function updateGoto() {
    if (!data || !visible() || !scroller.clientHeight) return;
    reportTop();
    const v = pageVerse();
    const mark = v == null ? null : verseMarks.get(v);
    if (!mark) {
      goto.hidden = true;
      return;
    }
    const top = mark.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    const near = top >= -4 && top <= scroller.clientHeight * 0.35;
    goto.hidden = near || topVerse() === v;
    goto.textContent = `Go to verse ${v}`;
    goto.dataset.verse = String(v);
  }

  goto.addEventListener("click", () => {
    const v = Number(goto.dataset.verse);
    if (!verseMarks.has(v)) return;
    scrollToVerse(v);
    // The button is about to hide itself; focus goes to the verse's first word.
    const i = firstWordOf(flat, v);
    setRover(i);
    buttons[i]?.focus({ preventScroll: true });
    goto.hidden = true;
  });

  // The verse at the Greek's top, told to `onTopVerse` when the reader's
  // scrolling changes it. A move made here (opening at a verse, goToVerse,
  // a selected word brought into view) is not told back: only scrolling the
  // reader started counts, so two panes kept in step never chase each other,
  // and a verse near the chapter's end, which can't reach the top, isn't
  // pulled back to the one that does.
  let readerScrolled = false;
  if (onTopVerse) {
    const byReader = () => { readerScrolled = true; };
    for (const type of ["wheel", "pointerdown", "touchstart", "keydown"]) {
      scroller.addEventListener(type, byReader, { passive: true });
    }
  }
  function reportTop() {
    if (!onTopVerse || !verses.length || !readerScrolled) return;
    const v = topVerse();
    if (v == null || v === toldTop) return;
    toldTop = v;
    onTopVerse(v);
  }

  /**
   * The pane was moved (desk-page.js redraws Study's panes, which takes each
   * off the page and puts its scrolling back): what that scroll does next
   * isn't the reader's, so it isn't told back (BA51).
   */
  function settle() {
    readerScrolled = false;
  }

  /**
   * Bring a verse to the Greek's top, as the passage it follows moves (not
   * told back). Resolves to the verse shown, which for one the SBLGNT lacks
   * is the nearest before it (BA120), so the pane can say so (E157); null
   * when the Greek can't be had.
   */
  async function goToVerse(passageVerse) {
    if (!(await ensure())) return null;
    const verse = nearestVerse(verses, passageVerse);
    if (verse == null) return null;
    toldTop = verse;
    readerScrolled = false;
    if (selected == null) setRover(firstWordOf(flat, verse));
    scrollToVerse(verse);
    return verse;
  }

  /** The verse the Greek shows for a passage naming `v` (`nearestVerse`), or null before it has loaded. */
  const verseFor = (v) => (data ? nearestVerse(verses, v) : null);

  /* ── Words ─────────────────────────────────────────────────────── */

  function setRover(i) {
    if (i == null || i < 0 || !buttons[i]) return;
    if (buttons[rover]) buttons[rover].tabIndex = -1;
    rover = i;
    buttons[i].tabIndex = 0;
  }

  function select(i, { focus = false, scroll = true, pause = false } = {}) {
    if (i == null || !flat[i]) return;
    setRover(i);
    if (selected != null && buttons[selected]) {
      buttons[selected].setAttribute("aria-pressed", "false");
      buttons[selected].classList.remove("is-selected");
    }
    closeFind(); // its searches were the last word's
    selected = i;
    closeWord.hidden = false;
    findButton.hidden = false;
    hint.hidden = true;
    buttons[i].setAttribute("aria-pressed", "true");
    buttons[i].classList.add("is-selected");
    markSelectedLemma(i);
    if (focus) buttons[i].focus({ preventScroll: true });
    // The details first: they take height from the text, so the word is
    // placed against the Greek's final size.
    showDetails(i, { pause });
    updateNote();
    if (scroll) bringIntoView(buttons[i]);
    queueGoto();
  }

  /** Let go of the selected word: its tints and its entry go, and the pane is as it was before any word was chosen. */
  function deselect({ focus = false } = {}) {
    if (selected == null) return;
    const b = buttons[selected];
    if (b) {
      b.setAttribute("aria-pressed", "false");
      b.classList.remove("is-selected");
    }
    for (const k of selKin) k.classList.remove("is-sel-kin");
    selKin = [];
    selected = null;
    lexSeq++; // a lexicon still loading is for a word no longer chosen
    window.clearTimeout(lexTimer);
    clearCard();
    announce.replaceChildren();
    if (focus && b) b.focus({ preventScroll: true });
    queueGoto();
    updateNote();
  }

  /** The card with no word chosen: the hint alone, and "Add note" while Greek is selected. */
  function clearCard() {
    closeFind();
    wordHead.replaceChildren();
    lemmaLine.replaceChildren();
    hint.textContent = NO_WORD;
    hint.hidden = false;
    more.hidden = true;
    dict.hidden = true;
    closeWord.hidden = true;
    findButton.hidden = true;
    stuck(false);
  }

  closeWord.addEventListener("click", () => deselect({ focus: true }));

  // A note from the Greek (4k). The words a selection of the Greek covers,
  // each counted only if at least one of its letters is selected, so a
  // selection ending at a word's edge doesn't bring that word in.
  function selectedWords() {
    const sel = document.getSelection?.();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    const range = sel.getRangeAt(0);
    if (!scroller.contains(range.commonAncestorContainer)) return null;
    const out = [];
    const word = document.createRange();
    buttons.forEach((b, i) => {
      const t = b.firstChild;
      if (!t || !range.intersectsNode(b)) return;
      word.setStart(t, 0);
      word.setEnd(t, t.textContent.length);
      // The word ends after the selection starts, and starts before it ends.
      if (range.compareBoundaryPoints(Range.START_TO_END, word) > 0 && range.compareBoundaryPoints(Range.END_TO_START, word) < 0) {
        out.push(flat[i]);
      }
    });
    return out.length ? out : null;
  }

  /**
   * What a selection holds beyond its words: the text it covers before the
   * first word and after the last, out to the next word or verse number, so
   * a comma comes into the quote only if the reader selected it too.
   */
  function selectionEdges(words) {
    const sel = document.getSelection?.();
    if (!words || !sel?.rangeCount) return {};
    const range = sel.getRangeAt(0);
    const stop = (n) => n?.nodeType === 1 && (n.classList.contains("desk-greek__w") || n.classList.contains("desk-greek__vn"));
    // The part of the nodes from `from` to `to` the selection holds, as text.
    const covered = (from, to) => {
      const part = document.createRange();
      part.setStartBefore(from);
      part.setEndAfter(to);
      if (range.compareBoundaryPoints(Range.START_TO_START, part) > 0) part.setStart(range.startContainer, range.startOffset);
      if (range.compareBoundaryPoints(Range.END_TO_END, part) < 0) part.setEnd(range.endContainer, range.endOffset);
      return part.collapsed ? "" : part.toString();
    };
    const edge = (button, step) => {
      let near = null;
      let far = null;
      for (let n = button[step]; n && !stop(n); n = n[step]) {
        near ??= n;
        far = n;
      }
      if (!near) return "";
      return step === "nextSibling" ? covered(near, far) : covered(far, near);
    };
    const firstButton = buttons[flat.indexOf(words[0])];
    const lastButton = buttons[flat.indexOf(words[words.length - 1])];
    return {
      lead: firstButton ? edge(firstButton, "previousSibling") : "",
      trail: lastButton ? edge(lastButton, "nextSibling") : "",
    };
  }

  /**
   * Opens the note editor for `choice` (noteChoice's), beside `trigger`:
   * "Add note," or More where the strip's buttons fold (Q490). Unavailable,
   * nothing opens: the reason is under the button, and beside More's line.
   */
  function addNote(trigger, choice) {
    if (noteWhy) return;
    const made = choice && noteFromGreek(here, choice.words, choice.edges);
    if (!made) return;
    onAddNote(made.draft, trigger, { body: made.body });
  }

  /** What a note would start with now: the selected Greek, else the chosen word. */
  function noteChoice() {
    const words = selectedWords();
    if (words) return { words, from: "selection", edges: selectionEdges(words) };
    if (selected != null && flat[selected]) return { words: [flat[selected]], from: "word" };
    return null;
  }

  function updateNote() {
    if (addButton) {
      const choice = noteChoice();
      const span = choice && greekVerses(choice.words);
      addButton.hidden = !span;
      if (addWhy) addWhy.hidden = !span;
      updateMenu(choice?.from === "selection" ? span : null);
      // Its name says the verse and what the note starts from; the words
      // it shows, "Add note," begin it (greekNoteLabel).
      if (span) addButton.setAttribute("aria-label", greekNoteLabel(span, choice.from));
    }
    // The row of actions goes when it has none to show, and the strip when
    // it holds nothing: no word, and no Greek selected for a note.
    actions.hidden = findButton.hidden && (!addButton || addButton.hidden);
    top.hidden = selected == null && actions.hidden;
    fitStrip();
  }

  /* ── The strip at the card's top (Q490) ────────────────────────── */

  // It stays while the card scrolls under it, with a hairline once it has
  // (`--stuck`). Where the word, both buttons, and Close don't fit on its one
  // line (three panes, a large text size), the buttons fold into More, as a
  // pane's tabs fold (study-tabs.js). A strip not laid out never folds.
  function stuck(on) {
    top.classList.toggle("desk-greek__top--stuck", on);
  }
  details.addEventListener("scroll", () => stuck(details.scrollTop > 0), { passive: true });

  function fitStrip() {
    top.classList.remove("desk-greek__top--folded");
    let fold = false;
    if (!actions.hidden && !top.hidden && bar.clientWidth) {
      // Each part at its own width while the row measures: the word may
      // otherwise give way, and the row look roomier than it is.
      top.classList.add("desk-greek__top--measuring");
      try {
        const gap = parseFloat(getComputedStyle(bar).columnGap) || 0;
        const parts = [wordHead, actions, closeWord].filter((p) => !p.hidden && p.offsetWidth);
        const need = parts.reduce((w, p) => w + p.offsetWidth, 0) + gap * (parts.length - 1);
        fold = need > bar.clientWidth;
      } finally {
        top.classList.remove("desk-greek__top--measuring");
      }
    }
    top.classList.toggle("desk-greek__top--folded", fold);
    foldButton.hidden = !fold;
    details.style.setProperty("--desk-greek-strip", `${top.hidden ? 0 : top.offsetHeight}px`);
    if (!fold && findOpen?.button === foldButton) closeFind();
    if (fold && findOpen?.button === findButton) closeFind();
  }
  let fitFrame = 0;
  const queueFit = () => {
    cancelAnimationFrame(fitFrame);
    fitFrame = requestAnimationFrame(fitStrip);
  };
  // The pane's width, and the text size (the word and the buttons change
  // size with it), each move the line.
  const fits = typeof ResizeObserver === "function" ? new ResizeObserver(queueFit) : null;
  for (const n of [bar, wordHead, findButton, addButton]) if (n) fits?.observe(n);
  document.fonts?.ready?.then(queueFit).catch(() => {});

  // A selection of the Greek also gets a small menu beside it, with that one
  // choice (BVJ, 2026-11-23). It is the mouse's way; "Add note" on the card
  // stays the keyboard's, so the menu never takes focus or a tab stop. It
  // sits inside the scroller, so it scrolls with the words, and waits for
  // the mouse button to come up, as the scripture's selection panel does.
  // On a draft its one line is unavailable, its reason beside it and the
  // menu's description, as every desk menu's disabled line (E232). The menu
  // takes no focus, so there are no arrow keys to pass over it.
  const menu = addButton ? make("div", "desk-greek__selmenu") : null;
  const menuButton = menu ? make("button", "kit-row desk-greek__selmenu-btn") : null;
  let menuReasons = null;
  let pointerHeld = false;
  let menuKey = null; // the selection the menu is showing for
  let dismissedKey = null; // one Escape closed it for; it stays closed until the selection changes
  if (menu) {
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", "Selected Greek");
    menuButton.type = "button";
    menuButton.tabIndex = -1;
    menu.append(menuButton);
  }
  if (menu && noteWhy) {
    menuButton.setAttribute("aria-disabled", "true");
    menuButton.setAttribute("aria-describedby", `deskGreekSelWhy${idSuffix}`);
    // Inside the menu, since the menu itself comes and goes with the selection.
    menuReasons = describeUnavailable(menu, { id: `deskGreekSelMenuWhy${idSuffix}`, place: (n) => menu.append(n) });
  }

  function hideMenu() {
    if (!menu) return;
    menu.remove();
    menuKey = null;
  }

  function updateMenu(span) {
    if (!menu) return;
    const range = span && !pointerHeld ? document.getSelection().getRangeAt(0) : null;
    const key = range ? `${span.verse}-${span.endVerse}|${document.getSelection().toString()}` : null;
    if (!key || key === dismissedKey) {
      if (!key) dismissedKey = null;
      hideMenu();
      return;
    }
    if (key === menuKey && menu.isConnected) return;
    menuButton.replaceChildren(iconNode("note"));
    const words = span.endVerse > span.verse ? `Add note on verses ${span.verse}–${span.endVerse}` : `Add note on verse ${span.verse}`;
    if (noteWhy) {
      const hint = make("span", "desk-title__hint", noteWhy);
      hint.id = `deskGreekSelWhy${idSuffix}`;
      const both = make("span", "desk-greek__selmenu-words");
      both.append(make("span", "desk-title__label", words), hint);
      menuButton.append(both);
    } else {
      menuButton.append(words);
    }
    scroller.append(menu);
    menuReasons?.refresh();
    menuKey = key;
    placeMenu(range);
  }

  /** Above the selection's first line, or below its last where the top has no room. */
  function placeMenu(range) {
    const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
    const s = scroller.getBoundingClientRect();
    const first = rects[0] ?? range.getBoundingClientRect();
    const last = rects[rects.length - 1] ?? first;
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const gap = 6;
    const above = first.top - s.top - h - gap;
    const below = above < 0;
    const top = below ? last.bottom - s.top + gap : above;
    const x = below ? last.right - s.left - w : first.left - s.left;
    const left = Math.max(4, Math.min(x, scroller.clientWidth - w - 4));
    menu.style.top = `${top + scroller.scrollTop}px`;
    menu.style.left = `${left}px`;
  }

  // Selecting is many events in a drag; the button is worked out once it rests.
  let noteTimer = 0;
  const onSelection = () => {
    window.clearTimeout(noteTimer);
    noteTimer = window.setTimeout(updateNote, 60);
  };
  if (addButton) {
    document.addEventListener("selectionchange", onSelection);
    // A press keeps the selection it acts on.
    addButton.addEventListener("mousedown", (e) => e.preventDefault());
    addButton.addEventListener("click", () => addNote(addButton, noteChoice()));
    menu.addEventListener("mousedown", (e) => e.preventDefault());
    menuButton.addEventListener("click", () => {
      if (noteWhy) return; // unavailable: its reason shows beside it
      const words = selectedWords();
      const made = words && noteFromGreek(here, words, selectionEdges(words));
      if (!made) return;
      // Focus comes back to the first selected word, since the menu goes
      // with the selection.
      const back = buttons[flat.indexOf(words[0])] ?? addButton;
      // The menu goes once the editor takes focus (the selection ends).
      onAddNote(made.draft, menuButton, { body: made.body, restoreFocus: back });
    });
    scroller.addEventListener("pointerdown", (e) => {
      if (e.button === 0 && !menu.contains(e.target)) pointerHeld = true;
    });
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
    document.addEventListener("keydown", onMenuKey);
  }

  function onPointerUp() {
    if (!pointerHeld) return;
    pointerHeld = false;
    onSelection();
  }

  function onMenuKey(e) {
    if (e.key !== "Escape" || !menu?.isConnected) return;
    dismissedKey = menuKey;
    hideMenu();
  }

  /** Every word of the selected word's lemma gets a lighter green tint; they stay while the reader scrolls. */
  function markSelectedLemma(i) {
    for (const b of selKin) b.classList.remove("is-sel-kin");
    selKin = [];
    const lemma = flat[i].w[W.lemma];
    if (lemma == null) return;
    flat.forEach((f, j) => {
      if (j !== i && f.w[W.lemma] === lemma && buttons[j]) {
        buttons[j].classList.add("is-sel-kin");
        selKin.push(buttons[j]);
      }
    });
  }

  // Copying the Greek (BVJ, 2026-11-06): each word and sign is a button (a span
  // with role="button" since 4k), and a sheet's paste drops buttons with what
  // they hold (as it should for a web page's controls), so a copy reached a
  // sheet as spaces, commas and verse numbers. The clipboard gets the words as
  // Greek text instead: buttons become plain spans keeping their lang, the
  // screen reader's "Verse " goes, and the plain text puts a space after each
  // verse number and a blank line between paragraphs.
  el.addEventListener("copy", (e) => {
    const sel = document.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount || !e.clipboardData) return;
    const range = sel.getRangeAt(0);
    if (!el.contains(range.commonAncestorContainer)) return;
    const box = document.createElement("div");
    box.append(range.cloneContents());
    for (const n of box.querySelectorAll(".sr-only")) n.remove();
    for (const b of box.querySelectorAll('button, [role="button"]')) {
      const s = document.createElement("span");
      if (b.lang) s.lang = b.lang;
      s.textContent = b.textContent;
      b.replaceWith(s);
    }
    const html = box.innerHTML;
    for (const vn of box.querySelectorAll("sup")) vn.append(" ");
    // Walked, not read by paragraph: a lexicon entry's body holds none (GK3-12).
    const text = plainTextOf(box);
    if (!text) return;
    e.preventDefault();
    e.clipboardData.setData("text/plain", text);
    e.clipboardData.setData("text/html", html);
  });

  scroller.addEventListener("click", (e) => {
    const sign = e.target.closest(".desk-greek__sign");
    if (sign) {
      toApparatus(Number(sign.dataset.verse));
      return;
    }
    const word = e.target.closest(".desk-greek__w");
    if (!word) return;
    const i = Number(word.dataset.i);
    // Clicking the chosen word again lets it go.
    if (i === selected) deselect();
    else select(i, { scroll: true });
  });

  // Hovering a word also tints every word of its lemma in the chapter.
  let kin = [];
  const clearKin = () => {
    for (const b of kin) b.classList.remove("is-kin");
    kin = [];
  };
  scroller.addEventListener("pointerover", (e) => {
    const word = e.target.closest?.(".desk-greek__w");
    clearKin();
    if (!word || e.pointerType === "touch") return;
    const lemma = flat[Number(word.dataset.i)]?.w[W.lemma];
    if (lemma == null) return;
    flat.forEach((f, i) => {
      if (f.w[W.lemma] === lemma && buttons[i] !== word) {
        buttons[i].classList.add("is-kin");
        kin.push(buttons[i]);
      }
    });
  });
  scroller.addEventListener("pointerleave", clearKin);

  // Enter and Space press a word or a sign, as they would a <button>.
  scroller.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const control = e.target.closest?.(".desk-greek__w, .desk-greek__sign");
    if (!control) return;
    e.preventDefault();
    control.click();
  });

  scroller.addEventListener("keydown", (e) => {
    const word = e.target.closest?.(".desk-greek__w");
    // Shift passes through, so a reader can extend a selection of the Greek by
    // keyboard and copy it (GK8-4).
    if (!word || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
    // The keys are the Greek's own, so the text doesn't scroll by itself.
    e.preventDefault();
    const to = moveFrom(flat, Number(word.dataset.i), e.key);
    if (to != null) select(to, { focus: true, pause: true });
  });

  /** Select the word at a verse and place, and (with focus) move focus to it. */
  async function selectWord(verse, t, { focus = false } = {}) {
    if (!(await ensure())) return false;
    const i = indexOfWord(flat, verse, t);
    if (i < 0) return false;
    select(i, { focus });
    return true;
  }

  /** Focus on the selected word, else the roving one; false when the text has none. */
  function focusText() {
    const b = buttons[selected ?? rover];
    if (!b) return false;
    b.focus({ preventScroll: true });
    return true;
  }

  /* ── The apparatus ─────────────────────────────────────────────── */

  let litTimer = 0;
  function toApparatus(verse) {
    // A note on a span of verses sits under the span's first verse.
    const noteVerses = (data.apparatus ?? []).map((a) => a[0]);
    const at = noteVerseFor(noteVerses, verse);
    const item = at == null ? null : scroller.querySelector(`.desk-greek__app-item[data-app-verse="${at}"]`);
    if (!item) return;
    bringIntoView(item);
    scroller.querySelector(".desk-greek__app-item.is-lit")?.classList.remove("is-lit");
    item.classList.add("is-lit");
    window.clearTimeout(litTimer);
    litTimer = window.setTimeout(() => item.classList.remove("is-lit"), LIT_MS);
    item.focus({ preventScroll: true });
  }

  function backToText(verse) {
    const i = firstWordOf(flat, verse);
    if (i < 0) return;
    scrollToVerse(verse);
    setRover(i);
    buttons[i].focus({ preventScroll: true });
  }

  /* ── The line between the Greek and the entry ──────────────────── */

  // Draggable between a quarter and three quarters either way (BVJ,
  // 2026-10-17); rules in src/lib/desk-greek-split.mjs. Untouched, the entry
  // takes what it needs, as before. The line shows only while a word is
  // open (desk-greek.css), and the reader's share is kept for the visit.
  let share = keptGreekSplit();
  let splitFrame = 0;

  // The entry's share as it stands: the reader's, else what it measures.
  const measuredShare = () =>
    clampSplit(details.offsetHeight / (details.offsetHeight + scroller.offsetHeight)) ?? 0.5;

  // The one place the handle's value is written, so the number and its words
  // can't drift (BA112). A separator needs a value whenever it can be focused.
  function writeSplitValue(value) {
    const pct = Math.round(value * 100);
    splitter.setAttribute("aria-valuenow", String(pct));
    splitter.setAttribute("aria-valuetext", `Entry ${pct} percent, Greek ${100 - pct} percent`);
  }

  function setShare(next, { keep = true } = {}) {
    share = next;
    if (share == null) {
      el.removeAttribute("data-split");
      el.style.removeProperty("--desk-greek-split");
      splitter.removeAttribute("aria-valuenow");
      splitter.removeAttribute("aria-valuetext");
    } else {
      el.dataset.split = "";
      el.style.setProperty("--desk-greek-split", String(share));
      writeSplitValue(share);
    }
    if (keep) {
      try {
        if (share == null) sessionStorage.removeItem("lit-desk-greek-split");
        else keepGreekSplit(share);
      } catch (_) {}
      document.dispatchEvent(new CustomEvent(WIDTHS_EVENT, { detail: { kept: share != null } }));
    }
    // The text changed height under the word: bring it back into view.
    cancelAnimationFrame(splitFrame);
    splitFrame = requestAnimationFrame(() => {
      // After a reset the entry sizes itself again: say what it came to.
      if (share == null) writeSplitValue(measuredShare());
      if (selected != null && buttons[selected]) bringIntoView(buttons[selected]);
    });
  }

  splitter.setAttribute("aria-valuemin", String(MIN_SPLIT * 100));
  splitter.setAttribute("aria-valuemax", String(MAX_SPLIT * 100));
  if (share != null) setShare(share, { keep: false });
  // The entry sizes itself until the line is moved, so read it when focused.
  splitter.addEventListener("focus", () => writeSplitValue(share ?? measuredShare()));
  // "Reset widths" forgets it. Only an event saying nothing is kept does: our
  // own move sends kept: true, and where storage is blocked a read would find
  // nothing and snap the line back (BA113).
  const onWidths = (e) => {
    if (forgetsSplit(share, e.detail)) setShare(null, { keep: false });
  };
  document.addEventListener(WIDTHS_EVENT, onWidths);

  // As every draggable line is (line-menu.js): Up raises it (the entry
  // grows), Down lowers it, Shift takes bigger steps, and Home and End take it
  // to the top and the bottom. A click, Enter or Space opens its menu, whose
  // last line lets the entry size itself again (it was Enter and a double
  // click until XA8-1). The menu's steps are two arrow steps a press, a tenth
  // of the room.
  wireLine(splitter, {
    along: "horizontal",
    draggingClass: "desk-greek__split--dragging",
    drag: (_, ev) => {
      const next = splitFromPointer({
        y: ev.clientY,
        top: scroller.getBoundingClientRect().top,
        bottom: details.getBoundingClientRect().bottom,
      });
      if (next != null) setShare(next);
    },
    nudge: (dir, big) => setShare(clampSplit((share ?? measuredShare()) - dir * (big ? 5 : 1) * SPLIT_STEP)),
    toEnd: (dir) => setShare(dir < 0 ? MAX_SPLIT : MIN_SPLIT),
    menu: () => {
      // Its limits are read from the line's value, which the entry sizing
      // itself leaves unset.
      writeSplitValue(share ?? measuredShare());
      return {
        label: "Entry size",
        more: "Larger entry",
        less: "Smaller entry",
        step: (dir) => setShare(clampSplit((share ?? measuredShare()) + dir * 2 * SPLIT_STEP)),
        reset: { label: "Let the entry size itself", run: () => setShare(null), shown: () => share != null },
      };
    },
  });

  /* ── The word's details ────────────────────────────────────────── */

  const lemmaOf = (w) => data.lemmas?.[w[W.lemma]] ?? null;

  function showDetails(i, { pause = false } = {}) {
    const { w, verse } = flat[i];
    const lemma = lemmaOf(w);
    const pos = w[W.pos];
    const parse = w[W.parse];
    details.scrollTop = 0;
    more.hidden = false;
    // The separator shows with the entry, and a focusable one carries its value from then (LV-2).
    requestAnimationFrame(() => writeSplitValue(share ?? measuredShare()));
    const lemmaForm = lemma?.[0] ?? null;

    // The strip holds the word as it stands; under it its dictionary form
    // and that form's transliteration, the glossary's pair ("λόγος logos";
    // greek-translit.mjs), its Strong's number, and how often it comes in the
    // chapter (GK-09, GK-17; Q490). The word, the form, and the number are
    // links to "Find this word"'s searches for them, which the menu keeps
    // (BVJ, 2026-12-03; Q458). The form's link is the search for every
    // place it appears, so the count needs no link of its own.
    const find = Object.fromEntries(findLines(i).map((line) => [line.key, line.ask]));
    wordHead.replaceChildren(
      find.form ? saysWhat(searchLink("desk-greek__term", w[W.text], find.form), "Form") : w[W.text],
    );
    lemmaLine.replaceChildren();
    if (lemmaForm) {
      const f = saysWhat(searchLink("desk-greek__term desk-greek__lemma-form", lemmaForm, find.lemma), "Lemma");
      f.lang = "grc";
      lemmaLine.append(
        make("span", "sr-only", "Dictionary form: "),
        f,
        " ",
        make("span", "desk-greek__translit", glossaryTranslit(lemmaForm)),
      );
      if (find.strong) {
        const number = searchLink("desk-greek__term desk-greek__strong", `Strong’s ${find.strong.q}`, find.strong);
        lemmaLine.append(" · ", saysWhat(number, "Strong"));
      }
      const count = flat.filter((x) => x.w[W.lemma] === w[W.lemma]).length;
      lemmaLine.append(" · ", make("span", "desk-greek__count", `${count} in this chapter`));
    }

    // The parsing in words, MorphGNT's code beside it (GK-10), a plain line
    // with no label (Q490).
    formBox.replaceChildren();
    let inWords = "";
    if (pos || parse) {
      inWords = describeParse(pos, parse);
      formBox.append(inWords, " ", make("span", "desk-greek__code", [pos, parse].filter(Boolean).join(" ")));
    } else {
      formBox.append("No parsing for this word.");
    }

    announce.replaceChildren();
    const said = make("span", null, w[W.text]);
    said.lang = "grc";
    // The parsing in words only: the code beside it is MorphGNT's raw string, not for the ear.
    announce.append(said, ". ", inWords || "No parsing for this word.");

    const range = borrowedFor(data.borrowed, verse);
    const from = range ? BORROWED[range[2]]?.from : null;
    fromLine.hidden = !from;
    fromLine.textContent = from ?? "";

    renderLit(lemmaForm, verse);
    renderApparatusLine(w, verse);

    // The Dictionary needs a lemma to look up.
    dict.hidden = !lemma;
    window.clearTimeout(lexTimer);
    if (lemma) {
      markLexicon();
      // The arrow keys select each word they pass, and each would ask for a
      // lexicon shard (up to 200 KB), so only the word the reader rests on
      // loads (GK-10). The word itself is announced at once, above.
      // A click or a search answer rests on its word at once, so only the
      // arrow keys wait (GK3-11); a word still shows "Loading…" until its
      // entry arrives.
      if (pause) {
        setLex(make("p", "desk-greek__muted", "Loading…"));
        lexTimer = window.setTimeout(renderLexicon, LEXICON_PAUSE);
      } else {
        renderLexicon();
      }
    } else {
      setLex();
    }
  }

  /**
   * The lexicon's box holds `nodes`, the caveat after the first meaning:
   * UBS's "At this word," or STEPBible's first brief entry; where neither
   * is, at the entry's top, before the meanings, as the row's own line
   * (GK-16; Q490). Until an entry shows, it waits under the box.
   */
  function setLex(...nodes) {
    dict.append(caveat); // out of the old entry before it goes
    lexBox.replaceChildren(...nodes);
    const out = nodes[0];
    if (!(out instanceof Element) || !out.matches(".desk-greek__ubs, .desk-greek__step")) return;
    const first = out.querySelector(".desk-greek__ubs > .desk-greek__senses-head + .desk-greek__senses, .desk-greek__step > .desk-greek__entry");
    if (first) first.after(caveat);
    else out.prepend(caveat);
  }

  /**
   * In the LIT here (GK-11): how the LIT renders the word where its
   * dictionary form is one of the page's glossary terms, with the entry's
   * link. Any other word has no such row (GK-13). The verse's footnotes
   * aren't listed (BVJ, 2026-12-02; Q454): This verse has them.
   */
  function renderLit(lemmaForm, verse) {
    litBox.replaceChildren();
    for (const term of lemmaForm ? termsForLemma(termData, lemmaForm) : []) {
      const rendered = renderingsIn(termData, term.id, verse);
      const p = make("p", "desk-greek__lit-line");
      if (rendered.length) p.append(`Rendered here as “${joinAnd(rendered)}.” `);
      const a = make("a", "kit-go", `Glossary: ${term.title}`);
      a.href = `/glossary/#${term.id}`;
      p.append(a);
      litBox.append(p);
    }
    // The row is the list's only one, so the list goes with it.
    litRows.hidden = !litBox.childNodes.length;
  }

  /** A word beside a text-critical sign says so, with a way to the note for keyboard readers. */
  function renderApparatusLine(w, verse) {
    appLine.replaceChildren();
    const marked = splitSigns(w[W.pre] + w[W.post]).some((x) => x.sign);
    appLine.hidden = !marked;
    if (!marked) return;
    const b = make("button", "kit-inline desk-greek__to-note", "Show note");
    b.type = "button";
    b.addEventListener("click", () => toApparatus(verse));
    appLine.append("This word carries a text-critical sign. ", b);
  }

  /* ── The lexicons ──────────────────────────────────────────────── */

  function lexError(retry) {
    const box = make("div", "desk-greek__lex-error");
    box.append(make("p", null, "The dictionary couldn’t be loaded."));
    const b = make("button", "kit-btn kit-btn--tinted desk-greek__retry", "Try again");
    b.type = "button";
    b.addEventListener("click", retry);
    box.append(b);
    return box;
  }

  async function renderLexicon() {
    if (selected == null) return;
    const n = ++lexSeq;
    const { w } = flat[selected];
    const lemma = lemmaOf(w);
    if (!lemma) return;
    const [, strong, ubsId] = lemma;
    const which = getLexicon();
    setLex(make("p", "desk-greek__muted", "Loading…"));
    try {
      const out = which === "step" ? await stepView(strong) : await ubsView(ubsId, w[W.sense]);
      if (n !== lexSeq) return;
      setLex(out);
    } catch (_) {
      if (n !== lexSeq) return;
      setLex(lexError(renderLexicon));
    }
  }

  async function ubsView(mainId, sense) {
    const wrap = make("div", "desk-greek__ubs");
    const entry = mainId ? await loadUbsEntry(mainId) : null;
    if (!entry) {
      wrap.append(make("p", "desk-greek__muted", "The UBS dictionary has no entry for this word."));
      return wrap;
    }
    const { here: at, others } = orderSenses(entry.senses, sense);
    const group = (label, items) => {
      if (label) wrap.append(make("h5", "desk-greek__senses-head", label));
      const ol = make("ol", "desk-greek__senses");
      for (const s of items) ol.append(senseItem(s.sense));
      wrap.append(ol);
    };
    if (at) {
      group("At this word", [at]);
      if (others.length) group("Other senses", others);
    } else {
      group(null, others);
    }
    return wrap;
  }

  /**
   * A UBS sense, its glosses first in full ink, then its definition, then
   * its domain in small type (Q490): the meaning before where Louw and Nida
   * file it.
   */
  function senseItem(s) {
    const li = make("li", "desk-greek__sense");
    if (s.glosses?.length) {
      const p = make("p", "desk-greek__glosses");
      appendLang(p, s.glosses.join("; "));
      li.append(p);
    }
    if (s.def) {
      const p = make("p", "desk-greek__def");
      appendLang(p, s.def);
      li.append(p);
    }
    const where = [s.domain, s.subdomain].filter(Boolean).join(" › ");
    const head = make("p", "desk-greek__sense-head");
    if (s.code) head.append(make("b", null, s.code));
    if (where) head.append(s.code ? " " : "", where);
    if (head.childNodes.length) li.append(head);
    if (s.comment) {
      const d = make("details", "desk-greek__comment");
      const cp = make("p");
      appendLang(cp, s.comment);
      d.append(make("summary", null, "Comment"), cp);
      li.append(d);
    }
    return li;
  }

  async function stepView(strong) {
    const wrap = make("div", "desk-greek__step");
    const entries = strong ? await loadStepEntries(strong) : [];
    if (!entries.length) {
      wrap.append(make("p", "desk-greek__muted", "STEPBible has no brief entry for this word."));
    }
    for (const e of entries) {
      const box = make("div", "desk-greek__entry");
      const head = make("p", "desk-greek__entry-head");
      const form = make("b", null, e.lemma);
      form.lang = "grc";
      head.append(form);
      if (e.translit) head.append(` ${e.translit}`);
      if (e.gloss) head.append(` · ${e.gloss}`);
      box.append(head);
      const body = make("div", "desk-greek__entry-body");
      sanitizeInto(body, e.html);
      const toggle = sourcesToggle(body);
      if (toggle) box.append(toggle);
      box.append(body);
      wrap.append(box);
    }
    if (strong) wrap.append(lsjSection(strong));
    return wrap;
  }

  /**
   * The full LSJ entry, always shown under the brief one with a heading of
   * its own (BVJ, 2026-10-13: a heading, not a button to reveal it), so it
   * is plain that LSJ is there.
   */
  function lsjSection(strong) {
    const box = make("section", "desk-greek__lsj");
    const out = make("div", "desk-greek__lsj-body");
    box.append(make("h5", "desk-greek__senses-head", "Full LSJ entry"), out);
    const fill = async () => {
      out.replaceChildren(make("p", "desk-greek__muted", "Loading…"));
      try {
        const entries = await loadLsjEntries(strong);
        const frag = document.createDocumentFragment();
        if (!entries.length) frag.append(make("p", "desk-greek__muted", "LSJ has no entry for this word."));
        for (const e of entries) {
          const entry = make("div", "desk-greek__entry");
          const head = make("p", "desk-greek__entry-head");
          const form = make("b", null, e.lemma);
          form.lang = "grc";
          head.append(form);
          entry.append(head);
          const body = make("div", "desk-greek__entry-body");
          sanitizeInto(body, e.html);
          const toggle = sourcesToggle(body);
          if (toggle) entry.append(toggle);
          entry.append(body);
          frag.append(entry);
        }
        out.replaceChildren(frag);
      } catch (_) {
        out.replaceChildren(lexError(fill));
      }
    };
    fill();
    return box;
  }

  /* ── The panel's side ──────────────────────────────────────────── */

  async function render() {
    if (!visible()) return;
    if (await ensure()) queueGoto();
  }

  /**
   * Take the tab down for good (BA115): Study's Greek pane builds a tab per
   * chapter, so each must let go of the window and the document.
   */
  function destroy() {
    destroyed = true;
    closeFind();
    window.removeEventListener("scroll", queueGoto);
    document.removeEventListener(WIDTHS_EVENT, onWidths);
    resizes?.disconnect();
    fits?.disconnect();
    cancelAnimationFrame(fitFrame);
    window.clearTimeout(litTimer);
    window.clearTimeout(lexTimer);
    window.clearTimeout(slowTimer);
    window.clearTimeout(noteTimer);
    document.removeEventListener("selectionchange", onSelection);
    document.removeEventListener("pointerup", onPointerUp);
    document.removeEventListener("pointercancel", onPointerUp);
    document.removeEventListener("keydown", onMenuKey);
    cancelAnimationFrame(splitFrame);
  }

  return { el, render, selectWord, focusText, goToVerse, verseFor, settle, destroy };
}
