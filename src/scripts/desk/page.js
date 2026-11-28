// src/scripts/desk/page.js
//
// What the desk needs to know about the page it runs on.

import { bookKeyToLabel } from "../../data/books.js";
import { pageAnchorText } from "../../lib/desk-anchor-dom.mjs";
import { footnotesFromDom } from "../../lib/desk-footnotes.mjs";
import { readOnPrefix } from "../../lib/read-on.mjs";
import { readBook } from "./page-kind.js";

/**
 * The page's own chapter's text. A chapter's page reads on into the chapters
 * around it (src/scripts/read-on.js), so the first `.chapter-paragraphs` in
 * the document may be one loaded above: the page's is its article's.
 */
export function pageTextBox() {
  return document.querySelector("article.chapter > .chapter-paragraphs");
}

/** The chapter this page shows, or null (an intro, a draft, any other page). */
export function pageChapter() {
  const article = document.querySelector("article.chapter[data-last-read-book]");
  const bookKey = article?.dataset.lastReadBook;
  const chapter = Number(article?.dataset.lastReadChapter);
  if (!bookKey || !chapter || !pageTextBox()) return null;
  return { bookKey, chapter, label: `${bookKeyToLabel(bookKey)} ${chapter}` };
}

/**
 * The chapter whose Greek the Notebook can show: a Chapter View chapter's, or a
 * draft chapter's (which has no LIT text yet), or null.
 */
export function greekChapter() {
  const here = pageChapter();
  if (here) return here;
  const article = document.querySelector("article.chapter[data-draft-book]");
  const bookKey = article?.dataset.draftBook;
  const chapter = Number(article?.dataset.draftChapter);
  if (!bookKey || !chapter) return null;
  return { bookKey, chapter, label: `${bookKeyToLabel(bookKey)} ${chapter}` };
}

/** The page's own chapter's scripture blocks. */
export function chapterBlocks() {
  return pageTextBox()?.children ?? [];
}

/**
 * This page's chapter as anchor text, read fresh: the map it carries points
 * at today's DOM nodes, so it is never kept across a change to the page
 * (desk-anchor-dom.mjs).
 */
export function chapterText() {
  return pageAnchorText(chapterBlocks());
}

/**
 * This Chapter View chapter's footnotes as the pinned-footnote rules read them
 * ([{ id, verse, text }], desk-footnotes.mjs), or null when the page isn't a
 * chapter. Read fresh, like chapterText. A note's text is its `.fn-body`
 * without the back-link, so what the reader sees is what a pin keeps.
 */
export function footnoteList() {
  if (!pageChapter()) return null;
  return footnotesFromDom(chapterBlocks(), (id) => {
    const body = document.getElementById(id)?.querySelector(".fn-body");
    if (!body) return null;
    const clone = body.cloneNode(true);
    clone.querySelector(".footnote-backlink")?.remove();
    return clone.innerHTML;
  });
}

/** The book Read View shows on this page, or null anywhere else (page-kind.js, which the first stage carries). */
export { readBook };

/** One chapter's blocks in Read View, where a whole book shares the page. */
export function readChapterBlocks(chapter) {
  return document.querySelectorAll(`[data-rm-text] .rm-block[data-chapter="${Number(chapter)}"]`);
}

/* ── /desk's LIT panes ───────────────────────────────────────────── */

// Each LIT pane on /desk (lit-pane.js) puts its text here, so the reader's
// marks can be drawn on it and read from it as they are on Chapter View
// (3g). A pane's text holds many chapters, and two panes may show the same
// one, so a chapter on /desk is a box, not the page.
const deskTexts = new Set();

/* ── A chapter's page that reads on ─────────────────────────────────── */

// A published chapter's page reads on into the rest of its book
// (src/scripts/read-on.js, which tells the page through `lit:read-on`), so
// like a LIT pane's its text holds many chapters: the page's own and every
// one loaded beside it. Its column is one of the desk's texts, and what
// draws marks on many chapters (lit-records.js, highlights.js,
// verse-labels.js, the margin's readingSource) draws them there too.

/** Whether this page reads on (a published chapter's). */
export function readsOnPage() {
  return Boolean(document.querySelector("#read-on-data"));
}

const readingText = readsOnPage() ? document.querySelector(".scripture-main") : null;
if (readingText) deskTexts.add(readingText);

/**
 * The reading page's chapters as { box, bookKey, chapter }, in the page's
 * order: its own and every published chapter loaded beside it (a draft's
 * entry has no text). Empty on any other page.
 */
export function readingChapterBoxes() {
  if (!readingText) return [];
  const here = pageChapter();
  const out = [];
  for (const box of readingText.querySelectorAll(
    "article.chapter > .chapter-paragraphs, .read-on__chapter[data-book][data-chapter] > .chapter-paragraphs",
  )) {
    const article = box.parentElement;
    if (article.matches("article.chapter")) {
      if (here) out.push({ box, bookKey: here.bookKey, chapter: here.chapter });
    } else {
      out.push({ box, bookKey: article.dataset.book, chapter: Number(article.dataset.chapter) });
    }
  }
  return out;
}

/**
 * A verse's number on this page, in its own chapter or one it reads on into
 * (whose ids carry the chapter: `john-4-v16`), or null.
 */
export function verseNumber(bookKey, chapter, verse) {
  const here = pageChapter();
  if (here && here.bookKey === bookKey && here.chapter === chapter) return document.getElementById(`v${verse}`);
  return readingText ? document.getElementById(`${readOnPrefix(bookKey, chapter)}v${verse}`) : null;
}

/**
 * The entry read-on.js made on this page for a chapter it reads on into (a
 * run of drafts is one entry, naming its chapters in `data-chapters`), or null.
 */
function loadedEntry(bookKey, chapter) {
  if (!readingText) return null;
  for (const box of readingText.querySelectorAll(".read-on__chapter[data-book]")) {
    if (box.dataset.book !== bookKey) continue;
    const chapters = (box.dataset.chapters ?? box.dataset.chapter ?? "").split(/\s+/).map(Number);
    if (chapters.includes(chapter)) return box;
  }
  return null;
}

/**
 * A chapter this page holds, as the Notebook names it while the reader is in
 * it: `{ bookKey, chapter, label, plural, draft, failed }`, its label the
 * heading the reader sees there ("Luke 23–24" for a run of drafts, which
 * `plural` marks; "Acts" for a book wholly in draft is one). The page's own
 * chapter, a draft's page's, or one it reads on into; null for a chapter the
 * page doesn't hold.
 */
export function chapterOnPage(bookKey, chapter) {
  if (!bookKey || !chapter) return null;
  const label = `${bookKeyToLabel(bookKey)} ${chapter}`;
  const here = pageChapter();
  if (here && here.bookKey === bookKey && here.chapter === chapter) return { ...here, plural: false, draft: false, failed: false };
  const draftPage = document.querySelector("article.chapter[data-draft-book]");
  if (draftPage?.dataset.draftBook === bookKey && Number(draftPage.dataset.draftChapter) === chapter) {
    return { bookKey, chapter, label, plural: false, draft: true, failed: false };
  }
  const entry = loadedEntry(bookKey, chapter);
  if (!entry) return null;
  const heading = document.getElementById(entry.getAttribute("aria-labelledby") ?? "")?.textContent.trim() || label;
  const run = (entry.dataset.chapters ?? "").split(/\s+/).filter(Boolean).length > 1;
  return {
    bookKey,
    chapter,
    label: heading,
    plural: run && heading !== bookKeyToLabel(bookKey),
    draft: entry.classList.contains("read-on__chapter--draft"),
    failed: entry.classList.contains("read-on__chapter--failed"),
  };
}

/**
 * A chapter's footnotes on this page, for the Notebook's Footnotes tab, in
 * the shape footnotes-view.js draws (as chapter-page.js reads a fetched
 * page): `{ bookKey, chapter, draft, footnotes: [{ id, pinId, label, verse }],
 * footnoteBody(id) }`. `id` is the note's id on this page and `pinId` its id
 * on its chapter's own page, which is what a pin names: a chapter read on
 * into carries its prefix (`john-4-fn-a`). Null for a chapter the page
 * doesn't hold or that didn't load.
 */
export function chapterFootnotes(bookKey, chapter) {
  const at = chapterOnPage(bookKey, chapter);
  if (!at || at.failed) return null;
  const footnoteBody = (id) => document.getElementById(id)?.querySelector(".fn-body") ?? null;
  if (at.draft) return { bookKey, chapter, draft: true, footnotes: [], footnoteBody };
  const here = pageChapter();
  const own = here && here.bookKey === bookKey && here.chapter === chapter;
  const article = own ? pageTextBox()?.parentElement : loadedEntry(bookKey, chapter);
  const text = article?.querySelector(":scope > .chapter-paragraphs");
  if (!text) return null;
  const prefix = own ? "" : readOnPrefix(bookKey, chapter);
  const footnotes = Array.from(article.querySelectorAll(":scope > .footnotes-wrap ol.footnotes > li[id]"), (li) => {
    const anchor = text.querySelector(`a[href="#${CSS.escape(li.id)}"]`);
    const verse = Number(anchor?.closest("[data-verse]")?.getAttribute("data-verse"));
    return {
      id: li.id,
      pinId: prefix && li.id.startsWith(prefix) ? li.id.slice(prefix.length) : li.id,
      label: li.querySelector(".footnote-backlink")?.textContent.trim() ?? "",
      verse: Number.isFinite(verse) && verse > 0 ? verse : null,
    };
  });
  return { bookKey, chapter, draft: false, footnotes, footnoteBody };
}

/**
 * A chapter's footnotes as the pinned-footnote rules read them, as
 * footnoteList gives the page's own: the page's own chapter, or one it reads
 * on into, read off that chapter's own list on the page. A chapter read on
 * into carries its prefix on every id here (`john-4-fn-a`); the list names
 * each note by its id on its chapter's own page (`fn-a`), as a pin's button
 * and a fetched page (chapter-page.js) do. Null for a chapter the page
 * doesn't hold or that has no text (a draft's entry, one that didn't load).
 * Read fresh, like chapterText.
 */
export function chapterFootnoteList(bookKey, chapter) {
  const here = pageChapter();
  if (here && here.bookKey === bookKey && here.chapter === chapter) return footnoteList();
  const article = loadedEntry(bookKey, chapter);
  const text = article?.querySelector(":scope > .chapter-paragraphs");
  if (!text) return null;
  const prefix = readOnPrefix(bookKey, chapter);
  const list = footnotesFromDom(text.children, (id) => {
    const li = document.getElementById(id);
    const body = li && article.contains(li) ? li.querySelector(".fn-body") : null;
    if (!body) return null;
    const clone = body.cloneNode(true);
    clone.querySelector(".footnote-backlink")?.remove();
    return clone.innerHTML;
  });
  return list.map((f) => (f.id.startsWith(prefix) ? { ...f, id: f.id.slice(prefix.length) } : f));
}

/** A chapter's Go deeper section on this page, its own or one it reads on into, or null. */
export function goDeeperOf(bookKey, chapter) {
  const here = pageChapter();
  if (here && here.bookKey === bookKey && here.chapter === chapter) return document.querySelector("article.chapter > .go-deeper");
  if (!readingText) return null;
  return readingText.querySelector(`.read-on__chapter[data-book="${bookKey}"][data-chapter="${Number(chapter)}"] > .go-deeper`);
}

/**
 * Fired on document when a LIT pane's text comes or goes, and when a chapter
 * comes into a pane's text or the pane clears it to go elsewhere
 * (`deskChaptersMoved`).
 */
export const DESK_TEXTS_EVENT = "lit:desk-texts";

const told = () => document.dispatchEvent(new CustomEvent(DESK_TEXTS_EVENT));

// A chapter loaded on the reading page comes into its text as a pane's would.
if (readingText) {
  document.addEventListener("lit:read-on", (e) => {
    if (e.detail?.type === "loaded") told();
  });
}

/**
 * Put a LIT pane's text (the element holding its chapters' sections) on the
 * desk's list. Returns what takes it off again.
 */
export function addDeskText(container) {
  deskTexts.add(container);
  told();
  return () => {
    if (deskTexts.delete(container)) told();
  };
}

/** A LIT pane tells the desk its text gained a chapter or was cleared. */
export function deskChaptersMoved() {
  told();
}

/** The LIT panes' texts on the page now. */
export function deskTextsNow() {
  return Array.from(deskTexts).filter((c) => c.isConnected);
}

/**
 * Every LIT pane's text on the desk's list, on the page or not: a pane is
 * built off the page, and every pane leaves it for a moment while the panes
 * are redrawn, so what watches their texts goes by the list.
 */
export function deskTextsListed() {
  return Array.from(deskTexts);
}

/**
 * Call `fn` when the set of chapters the LIT panes show has changed, at most
 * once a frame: for a view that judges records against the text only where a
 * pane shows their chapter (chapterTextFor), and draws nothing else from the
 * panes (BA121). `fn` is given the set of "book chapter" keys that came or
 * went. Returns what stops it.
 */
export function onDeskChapters(fn) {
  const shown = () => [...new Set(deskChapterBoxes().map((c) => `${c.bookKey} ${c.chapter}`))].sort().join("|");
  const set = () => new Set(deskChapterBoxes().map((c) => `${c.bookKey} ${c.chapter}`));
  let last = shown();
  let lastSet = set();
  let frame = 0;
  const check = () => {
    frame = 0;
    const now = shown();
    if (now === last) return;
    last = now;
    // The chapters that came or went, for a view that can tell they do not concern it.
    const nowSet = set();
    const changed = new Set([...nowSet].filter((k) => !lastSet.has(k)).concat([...lastSet].filter((k) => !nowSet.has(k))));
    lastSet = nowSet;
    fn(changed);
  };
  const heard = () => {
    if (!frame) frame = requestAnimationFrame(check);
  };
  document.addEventListener(DESK_TEXTS_EVENT, heard);
  return () => {
    document.removeEventListener(DESK_TEXTS_EVENT, heard);
    if (frame) cancelAnimationFrame(frame);
  };
}

/**
 * Every chapter the LIT panes show now, as { box, bookKey, chapter }, where
 * box is that chapter's `.chapter-paragraphs`. A chapter two panes show is
 * there twice. Read fresh: a pane adds and drops chapters as it scrolls.
 */
export function deskChapterBoxes() {
  const out = [];
  for (const container of deskTextsNow()) {
    if (container === readingText) {
      out.push(...readingChapterBoxes());
      continue;
    }
    for (const section of container.querySelectorAll(".desk-lit__chapter[data-key]")) {
      const box = section.querySelector(".chapter-paragraphs");
      const chapter = Number(section.dataset.chapter);
      if (box && section.dataset.book && chapter) out.push({ box, bookKey: section.dataset.book, chapter });
    }
  }
  return out;
}

/**
 * A chapter's anchor text from whichever view this page is: the page's
 * chapter or one it reads on into, or, on /desk, the first LIT pane showing
 * it. Null when the page doesn't show that chapter. Read fresh, like
 * chapterText.
 */
export function chapterTextFor(bookKey, chapter) {
  const here = pageChapter();
  if (here && here.bookKey === bookKey && here.chapter === chapter) return chapterText();
  if (deskTexts.size) {
    const at = deskChapterBoxes().find((c) => c.bookKey === bookKey && c.chapter === chapter);
    return at ? pageAnchorText(at.box.children) : null;
  }
  if (readBook() !== bookKey) return null;
  const blocks = readChapterBlocks(chapter);
  return blocks.length ? pageAnchorText(blocks) : null;
}

const LINE = "p, blockquote, li, h1, h2, h3, h4, h5, h6";

/**
 * Which line of the page a character of `text` (an anchor text read from the
 * page) sits in: the element of its nearest paragraph, poetry line or other
 * block, or null. Two highlights in different ones never merge
 * (STUDY-DESK-FORMAT.md, "Highlights that meet"), since a paragraph break
 * or a line of poetry isn't the space between two words.
 */
export function blockAt(text, pos) {
  const at = text.toDom(pos, "start");
  const el = at?.node?.parentElement;
  return el?.closest(LINE) ?? null;
}
