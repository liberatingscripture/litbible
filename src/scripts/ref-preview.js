// src/scripts/ref-preview.js
//
// Scripture reference previews. Hovering a reference link with a mouse, or
// tapping one on a touch screen, shows the verses in a panel with a link
// through to the chapter. Progressive enhancement: without JS, or from the
// keyboard, the link simply goes to the verse.
//
//   mouse   hover ~350ms opens; the panel stays while the pointer is over the
//           link or the panel; it never takes focus; a click navigates as it
//           always did. While a panel opened on purpose is up (a footnote,
//           a note's popover, a verse menu), a reference hovered in its words
//           or anywhere else previews over it, and it stays (lit-panel.js,
//           showOver; BVJ, 2026-12-05): where Study runs a computer reads its
//           footnotes in the margin, and the list at the chapter's foot,
//           where their references previewed, is out of the flow; and a
//           note's popover left open blocked every reference on the page
//   touch   the first tap opens the panel as a dialog (a bottom sheet on a
//           phone) instead of navigating; its "Open …" link navigates
//   keys    Enter follows the link; focus alone opens nothing
//
// Which links: the ones the render-time linker made (a.sref, from
// src/lib/scripture-refs.mjs, plus the glossary's "Where it appears" lists) and
// hand-written scripture links in an article body. Chapter navigation, the
// passage picker and the like are never previewed.
//
// Text comes from public/search/chapters/<book>-<chapter>.json (written by
// build-verse-index.mjs; drafts have none), fetched once per chapter.

import { BOOKS, bookKeyToLabel } from "../data/books.js";
import { versesFromLinkText, previewNumbers } from "../lib/ref-text-verses.mjs";
import { showPanel, closePanel, currentPanel, showOver, closeOver, currentOver } from "./lit-panel.js";
import { iconNode } from "../lib/icons.mjs";

// The Greek tab's search results are previewed too (they link a verse, with a
// Study address (greekHref: /study/?place=john-3:16&greek=16.7), read as its
// verse; one for the chapter on screen is
// a button, so it names its verse in data-preview-href instead). So are the
// Study Desk's Search pane's links to a verse, a topic's chapter, a Greek
// result and a glossary entry's references (.desk-search__link, 3m); a link
// there that isn't scripture has no preview, as parseRef finds.
const SELECTOR = "a.sref, .article__body a[href], .desk-greek__hit, .desk-search__link";
const HREF_RE = /^\/([0-9a-z]+)-(\d+)\/?(?:\?[^#]*)?(?:#v(\d+)(?:-(\d+))?)?$/;
const GREEK_RE = /^\/study\/?\?place=([0-9a-z]+)-(\d+):(\d+)&greek=\d+\.\d+$/;
const MAX_VERSES = 6;
const OPEN_DELAY = 350;
const CLOSE_DELAY = 250;

/** { key, chapter, verse, end } for a scripture link, or null. A link whose
 *  href is only the chapter but whose words name verses ("Romans 13:6-10 LIT",
 *  written by hand in an article) also gets `spans` and `cited`, read from
 *  those words, so its preview shows the verses and not the chapter's start. */
function parseRef(a) {
  let raw = a.dataset.previewHref || a.getAttribute("href") || "";
  // A Greek result's address (greekHref) is its verse, for the preview.
  const greek = raw.match(GREEK_RE);
  if (greek) raw = `/${greek[1]}-${greek[2]}#v${greek[3]}`;
  const m = raw.match(HREF_RE);
  if (!m || !(m[1] in BOOKS)) return null;
  const chapter = Number(m[2]);
  if (chapter < 1 || chapter > BOOKS[m[1]]) return null;
  const ref = {
    key: m[1],
    chapter,
    verse: m[3] ? Number(m[3]) : null,
    end: m[4] ? Number(m[4]) : null,
    href: raw.replace(/\?[^#]*/, ""),
  };
  if (!ref.verse) {
    const named = versesFromLinkText(a.textContent, chapter);
    if (named) Object.assign(ref, named);
  }
  return ref;
}

function refLabel({ key, chapter, verse, end, cited }) {
  let label = `${bookKeyToLabel(key)} ${chapter}`;
  if (cited) return `${label}:${cited}`;
  if (verse) label += `:${verse}`;
  if (verse && end && end > verse) label += `–${end}`;
  return label;
}

const chapterCache = new Map();

function loadChapter(key, chapter) {
  const id = `${key}-${chapter}`;
  if (!chapterCache.has(id)) {
    chapterCache.set(
      id,
      fetch(`/search/chapters/${id}.json`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    );
  }
  return chapterCache.get(id);
}

function buildPanel(ref, draft) {
  const label = refLabel(ref);
  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Preview of " + label);
  panel.tabIndex = -1;
  panel.classList.add("lit-panel--footnote", "lit-panel--preview");

  const header = document.createElement("div");
  header.className = "lit-panel__header";
  const heading = document.createElement("p");
  heading.className = "lit-panel__heading";
  heading.textContent = label;
  header.appendChild(heading);
  const close = document.createElement("button");
  close.type = "button";
  close.className = "kit-icon lit-panel__close";
  close.setAttribute("aria-label", "Close preview");
  close.append(iconNode("close"));
  // Over a footnote, only the preview goes.
  close.addEventListener("click", () => (currentOver()?.el === panel ? closeOver() : closePanel()));
  header.appendChild(close);
  panel.appendChild(header);

  const body = document.createElement("div");
  body.className = "lit-panel__body";
  const text = document.createElement("p");
  text.className = "ref-preview__text";
  text.textContent = draft ? "" : "Loading…";
  body.appendChild(text);
  panel.appendChild(body);

  const chapterName = `${bookKeyToLabel(ref.key)} ${ref.chapter}`;
  const open = document.createElement("a");
  open.className = "lit-panel__jump";
  open.href = ref.href;
  open.textContent = `Open ${chapterName} →`;
  // On the Study Desk a link that leaves the page opens apart, so the
  // reader's layout stays (E34). There the new-tab mark says where it goes,
  // so the arrow goes (E136): one mark, not two.
  if (document.querySelector("[data-desk-page]")) {
    open.target = "_blank";
    open.rel = "noopener noreferrer";
    open.textContent = `Open ${chapterName}`;
  }
  panel.appendChild(open);

  const setUnavailable = () => {
    text.textContent = `${chapterName} is still being translated.`;
  };

  if (draft) {
    setUnavailable();
  } else {
    loadChapter(ref.key, ref.chapter).then((verses) => {
      if (!Array.isArray(verses)) return setUnavailable();
      // Which verses to show, and whether more were asked for than fit. A
      // link that names verses only in its words (ref.spans) lists exactly
      // those; one with no verses at all shows the chapter's first three.
      let numbers = [];
      let more;
      if (ref.spans) {
        ({ numbers, more } = previewNumbers(ref.spans, verses.length, MAX_VERSES));
      } else {
        const first = ref.verse ?? 1;
        const last = Math.min(
          ref.verse ? ref.end ?? ref.verse : 3,
          first + MAX_VERSES - 1,
          verses.length
        );
        for (let v = first; v <= last; v++) numbers.push(v);
        const wanted = ref.verse ? ref.end ?? ref.verse : verses.length;
        more = last < wanted;
      }
      text.textContent = "";
      let shown = 0;
      let prev = 0;
      for (const v of numbers) {
        const t = verses[v - 1];
        // The gap mark is for a jump in what was asked for ("11, 14-17"), never
        // for a verse the LIT leaves out (Matthew 17:21), so it compares with
        // the last verse asked for rather than the last one shown.
        const jump = prev && v !== prev + 1;
        prev = v;
        if (!t) continue;
        if (shown) text.append(jump ? " … " : " ");
        const n = document.createElement("sup");
        n.className = "ref-preview__vn";
        n.textContent = String(v);
        text.append(n, " " + t);
        shown++;
      }
      if (more) text.append(" …");
      if (!shown) setUnavailable();
    });
  }
  return panel;
}

/* ── Opening ────────────────────────────────────────────────────────── */

let hoverTimer = 0;
let closeTimer = 0;

function openPreview(a, { hover }) {
  // A link gone from the page while the wait ran (a list drawn again, a tab
  // closed under the pointer) previews nothing: with no place of its own
  // the preview stood at the window's top left, over Study's sidebar (E298).
  if (!a.isConnected) return;
  const ref = parseRef(a);
  if (!ref) return;
  // A panel opened on purpose is never replaced by a hover: the preview shows
  // over it. One a hover opened (a preview, a key term's card) it replaces.
  // Asked when the wait is over, since that panel may have gone.
  const p = currentPanel();
  const over = hover && Boolean(p) && !p.hover;
  const panel = buildPanel(ref, a.hasAttribute("data-draft"));
  if (over) {
    showOver(a, panel, { extra: { kind: "preview", hover } });
  } else {
    showPanel(a, panel, {
      restoreFocus: hover ? null : a,
      extra: { kind: "preview", hover },
    });
  }
  if (hover) {
    panel.addEventListener("pointerenter", () => clearTimeout(closeTimer));
    panel.addEventListener("pointerleave", scheduleClose);
  } else {
    panel.focus({ preventScroll: true });
  }
}

function scheduleClose() {
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    if (currentOver()?.kind === "preview") return closeOver();
    const p = currentPanel();
    if (p?.kind === "preview" && p.hover) closePanel();
  }, CLOSE_DELAY);
}

function previewLink(target) {
  const a = target?.closest?.(SELECTOR);
  return a && parseRef(a) ? a : null;
}

// Mouse hover. A panel someone opened on purpose (a verse menu, a footnote,
// a note's popover, a tapped preview) is never replaced by one that merely
// passed under the pointer: the preview shows over it (openPreview).
/**
 * A hover's preview whose link has left the page goes at the pointer's next
 * move off it (E298): no pointerout comes from a link taken out under the
 * pointer, so nothing else would close it. One opened on purpose keeps its ×.
 */
function dropStranded(target) {
  const over = currentOver();
  if (over?.kind === "preview" && over.hover && !over.trigger?.isConnected && !over.el.contains(target)) {
    closeOver();
    return;
  }
  const p = currentPanel();
  if (p?.kind === "preview" && p.hover && !p.trigger?.isConnected && !p.el.contains(target)) closePanel();
}

document.addEventListener("pointerover", (e) => {
  if (e.pointerType !== "mouse") return;
  dropStranded(e.target);
  const a = previewLink(e.target);
  if (!a) return;
  clearTimeout(closeTimer);
  if (currentPanel()?.trigger === a || currentOver()?.trigger === a) return;
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => openPreview(a, { hover: true }), OPEN_DELAY);
});

document.addEventListener("pointerout", (e) => {
  if (e.pointerType !== "mouse") return;
  const a = previewLink(e.target);
  if (!a || a.contains(e.relatedTarget)) return;
  clearTimeout(hoverTimer);
  if (currentPanel()?.trigger === a || currentOver()?.trigger === a) scheduleClose();
});

// Touch: the first tap previews instead of navigating. The pointer type is
// read from the pointerdown that precedes the click, since a click event
// doesn't carry one everywhere.
let lastPointerType = "mouse";
document.addEventListener(
  "pointerdown",
  (e) => {
    lastPointerType = e.pointerType;
  },
  true
);

document.addEventListener("click", (e) => {
  if (lastPointerType === "mouse" || e.detail === 0) return; // mouse or keyboard
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = previewLink(e.target);
  // A button (a Greek result on this chapter) does its own job on a tap.
  if (!a || a.tagName !== "A") return;
  const p = currentPanel();
  if (p?.kind === "preview" && p.trigger === a) {
    closePanel();
  } else {
    openPreview(a, { hover: false });
  }
  e.preventDefault();
  e.stopPropagation();
});
