// src/scripts/desk/sheets/sheet-text.js
//
// The formatted-text editor of the sheet editor on /desk (STUDY-DESK.md, D9;
// "Order of work", 3f): a formatting bar and a contenteditable area for a sheet's
// `text` and `question` modules, whose html is the one canonical form
// STUDY-DESK-FORMAT.md ("Formatted text") defines and
// src/lib/desk-sheet-format.mjs enforces.
//
// The rules it keeps:
//  - The editor never decides what is saved. Whatever the area holds is
//    reported through sanitizeSheetHtml, the same function every client
//    uses, so what the reader sees and what is stored can only differ where
//    the format drops something. A lone empty paragraph is reported as "".
//  - It never replaces the area's DOM while the reader is typing. The caller
//    saves the sanitized form, and calls setHtml only when the editor does not
//    have focus (a change from another tab, an undo).
//  - Nothing is reported twice: a value equal to the last one reported or
//    given is not sent again. Changes go out 400 ms after the last input, and
//    at once on flush(), on focus leaving the whole editor, and on destroy().
//  - Pasted or dropped text is read by pastedSheetHtml (the sanitizer, plus
//    what Google Docs, Word and web pages mean) before it goes in, so a paste
//    can't bring in a style, an image, or a tag the format doesn't have.
//  - The formatting bar is one tab stop (the WAI-ARIA toolbar pattern, arrow
//    keys inside it): Bold, Italic, Link, Paragraph ▾, List ▾, and More
//    formatting ▾ (SITE-FEATHERBOA.md, "Sheets"; SH-10, SH-11). A press never
//    takes focus from the text: the selection is remembered, and put back
//    before an action is applied. Escape in the bar goes back to the text.
//  - One bar at a time (Audit 5, SH5-6; SH-13): it shows only while focus is
//    in the editor (or one of its menus or its link form is open). Tab goes
//    from the text to it (SH-14). On a sheet's page it lies over the page,
//    above the part and its controls line, never in the flow
//    (desk-sheet-page.css; ST-60), so showing it moves no words and it never
//    covers the ones being chosen; its status line is its top row, so a
//    message moves none of its buttons, and the link form takes its place.
//  - A menu line that can't be used now says why beside itself, and the menu
//    says so to a screen reader (describeUnavailable, menu-reasons.js).
//  - Every action first sends `desk:rich-command` from the editor, which the
//    page's layout answers by holding the part (sheet-page-layout.js), so no
//    page break moves under what the action changes.
//  - Styles are names. A span carries data-font, data-size, data-color or
//    data-mark and nothing else; how "red" looks is the stylesheet's
//    business (desk.css, `.desk-rich`).
//
// The browser commands bold, italic, lists and the like go through
// document.execCommand: deprecated, but present in every browser the
// preview targets, and the only way to keep the browser's own undo working
// for them. The named styles, text alignment, the horizontal line and
// un-quoting edit the DOM directly, so the browser's undo steps over them.

import { ALIGNMENTS, SPAN_STYLES, pastedSheetHtml, sanitizeSheetHtml } from "../../../lib/desk-sheet-format.mjs";
import { iconNode } from "../../../lib/icons.mjs";
import { setTip } from "../../tip.js";
import { setWords } from "../dom.js";
import { describeUnavailable } from "../menu-reasons.js";

const STYLE_KEYS = Object.keys(SPAN_STYLES);
const SAVE_DELAY = 400;
const MAX_LIST_DEPTH = 3;
const EMPTY_BLOCK = "<p><br></p>";

// The fonts by their faces' names, each drawn in its face (desk-sheet-view.css).
const STYLE_LABELS = {
  font: { serif: "Literata", display: "Fraunces", atkinson: "Atkinson Next" },
  size: { small: "Small", large: "Large", larger: "Larger" },
  color: { red: "Red", blue: "Blue", green: "Green", purple: "Purple", gray: "Gray" },
  mark: { yellow: "Yellow", green: "Green", blue: "Blue", pink: "Pink" },
};
const STYLE_GROUP_NAMES = { font: "Font", size: "Size", color: "Text color", mark: "Background" };
/** The item that means "no attribute" in each group, and where it sits in the list. */
const STYLE_DEFAULTS = { font: ["Source Sans 3 (default)", 0], size: ["Normal", 1], color: ["Default", 0], mark: ["None", 0] };
const ALIGN_LABELS = { center: "Center", right: "Right", justify: "Justified" };
/** How far in from the edges of what the editor can be seen in a menu keeps, in pixels. */
const EDGE = 8;

/** An element with a class and, optionally, text. */
function make(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}

/**
 * Whether a mouse button is down anywhere on the page. Where the bar is in
 * the flow (off a sheet's page), a press that moves focus from one editor to
 * something else would hide that editor's bar at once and slide everything
 * below it up under the pointer before the press ended, so a button pressed
 * down there could lose its click. The bar stays until the press is over
 * instead (createSheetText's focusout).
 */
let pointerDown = false;
let watchingPointer = false;
function watchPointer() {
  if (watchingPointer) return;
  watchingPointer = true;
  const up = () => {
    pointerDown = false;
  };
  document.addEventListener(
    "pointerdown",
    () => {
      pointerDown = true;
    },
    true,
  );
  document.addEventListener("pointerup", up, true);
  document.addEventListener("pointercancel", up, true);
}

const escText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => escText(s).replace(/"/g, "&quot;");

/** A link address the sheet can keep, from what the reader typed; null when it is none. */
function normalizeAddress(raw) {
  const v = raw.trim();
  if (!v || /[\s<>"]/.test(v)) return null;
  if (/^(?:https?:\/\/|mailto:)\S+/i.test(v)) return v;
  if (v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\")) return v;
  if (/^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(v)) return `mailto:${v}`;
  if (/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d+)?(?:[/?#]\S*)?$/i.test(v)) return `https://${v}`;
  return null;
}

/** Plain text as paragraphs (blank lines) and line breaks (single newlines). */
function plainToHtml(text) {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.replace(/^\n+|\n+$/g, ""))
    .filter(Boolean)
    .map((p) => `<p>${escText(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** Whether a drag under way began in a sheet's own text (any editor's); its drop is the browser's. */
let draggingText = false;

/** A collapsed range where a drop at (x, y) lands, or null. */
function caretAt(x, y) {
  const pos = document.caretPositionFromPoint?.(x, y);
  if (pos?.offsetNode) {
    const range = document.createRange();
    range.setStart(pos.offsetNode, pos.offset);
    return range;
  }
  return document.caretRangeFromPoint?.(x, y) ?? null;
}

/** The inside of html that is one plain paragraph, so a paste can join the line it lands in; else null. */
function singleParagraphInner(html) {
  const m = /^<p(?: data-align="[a-z]+")?>([\s\S]*)<\/p>$/.exec(html);
  if (!m || /<\/?(?:p|h2|h3|ul|ol|li|blockquote|hr)[\s>]/.test(m[1])) return null;
  return m[1];
}

function exec(command, value) {
  try {
    return document.execCommand(command, false, value);
  } catch {
    return false;
  }
}

function queryState(command) {
  try {
    return document.queryCommandState(command);
  } catch {
    return false;
  }
}

/**
 * The formatted-text editor for a sheet's text modules.
 *
 * @param {{ html: string, label: string, placeholder?: string, idPrefix: string,
 *   onChange: (html: string) => void }} options
 *   `html` is the starting text (sanitized on the way in); `label` names the
 *   text for a screen reader ("Text", "Question"); `idPrefix` keeps ids apart
 *   from other editors on the page; `onChange` gets the sanitized html.
 * @returns {{ el: HTMLElement, setHtml(html: string): void, focus(): void,
 *   hasFocus(): boolean, flush(): void, destroy(): void }}
 */
export function createSheetText({ html, label, placeholder, idPrefix, onChange }) {
  const el = make("div", "desk-rich-editor");
  const toolbar = make("div", "desk-rich-toolbar");
  const editable = make("div", "desk-rich");
  const status = make("div", "desk-rich-status");
  const editableId = `${idPrefix}-text`;

  toolbar.id = `${idPrefix}-toolbar`;
  toolbar.setAttribute("role", "toolbar");
  toolbar.setAttribute("aria-label", `Formatting for ${label}`);
  toolbar.setAttribute("aria-controls", editableId);

  editable.id = editableId;
  editable.contentEditable = "true";
  editable.setAttribute("role", "textbox");
  editable.setAttribute("aria-multiline", "true");
  editable.setAttribute("aria-label", label);
  editable.spellcheck = true;
  if (placeholder) editable.dataset.placeholder = placeholder;

  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  /** The canonical form of html, with a lone empty paragraph read as no text. */
  function canon(source) {
    const clean = sanitizeSheetHtml(source);
    return clean === EMPTY_BLOCK ? "" : clean;
  }

  let last = canon(html);
  let dirty = false;
  let timer = 0;
  let statusTimer = 0;
  let lastRange = null;
  let openMenu = null;
  let linkAnchor = null;
  let leaving = false;

  watchPointer();

  /**
   * The bar shows while focus is in the editor (desk.css, :focus-within),
   * and also while a menu or the link form is open and for the rest of a press
   * that took focus elsewhere, when focus can be outside the editor. On a
   * sheet's page the link form takes the bar's place while it is open
   * (--linking; desk-sheet-page.css).
   */
  function showTools() {
    el.classList.toggle("desk-rich-editor--tools", Boolean(openMenu) || !linkForm.hidden || leaving);
    el.classList.toggle("desk-rich-editor--linking", !linkForm.hidden);
  }

  /* ── Reporting changes ───────────────────────────────────────── */

  function emit() {
    clearTimeout(timer);
    timer = 0;
    dirty = false;
    const now = canon(editable.innerHTML);
    if (now === last) return;
    last = now;
    onChange(now);
  }

  function isEmpty() {
    return editable.children.length <= 1 && !editable.textContent.trim() && !editable.querySelector("hr, ul, ol, blockquote");
  }

  function updateEmpty() {
    editable.toggleAttribute("data-empty", isEmpty());
  }

  function changed() {
    dirty = true;
    updateEmpty();
    clearTimeout(timer);
    timer = setTimeout(emit, SAVE_DELAY);
  }

  function say(message) {
    // Replaced, so a message said twice is heard twice.
    status.textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      // Cleared in place, since the reader may be typing by now (setWords).
      setWords(status, "");
    }, 5000);
  }

  function load(source) {
    const clean = canon(source);
    editable.innerHTML = clean || EMPTY_BLOCK;
    last = clean;
    dirty = false;
    clearTimeout(timer);
    timer = 0;
    lastRange = null;
    updateEmpty();
  }

  /* ── The selection ───────────────────────────────────────────── */

  const selection = () => document.getSelection();

  /** The live selection's range when it lies in the text, else null. */
  function rangeInside() {
    const sel = selection();
    if (!sel || !sel.rangeCount) return null;
    const range = sel.getRangeAt(0);
    return editable.contains(range.commonAncestorContainer) ? range : null;
  }

  function placeCaret(node, offset) {
    const range = document.createRange();
    range.setStart(node, offset);
    range.collapse(true);
    const sel = selection();
    sel.removeAllRanges();
    sel.addRange(range);
    lastRange = range.cloneRange();
  }

  function caretToEnd() {
    const range = document.createRange();
    range.selectNodeContents(editable);
    range.collapse(false);
    const sel = selection();
    sel.removeAllRanges();
    sel.addRange(range);
    lastRange = range.cloneRange();
  }

  function prepareCommands() {
    exec("styleWithCSS", false);
    exec("defaultParagraphSeparator", "p");
  }

  /** Focus the text with the selection the reader had; the end of the text if there was none. */
  function restore() {
    prepareCommands();
    editable.focus({ preventScroll: true });
    if (lastRange && editable.contains(lastRange.commonAncestorContainer)) {
      const sel = selection();
      sel.removeAllRanges();
      sel.addRange(lastRange.cloneRange());
    } else {
      caretToEnd();
    }
  }

  /** Where a boundary sits among the text's characters, counted from its start. */
  function textOffset(node, offset) {
    const range = document.createRange();
    range.selectNodeContents(editable);
    range.setEnd(node, offset);
    return range.toString().length;
  }

  /** The boundary `count` characters into the text: [text node, offset], or null with no text. */
  function boundaryAt(count) {
    const walker = document.createTreeWalker(editable, NodeFilter.SHOW_TEXT);
    let left = count;
    let last = null;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      last = n;
      if (left <= n.length) return [n, left];
      left -= n.length;
    }
    return last ? [last, last.length] : null;
  }

  /**
   * A command that changes the blocks and not the words, with the selection
   * put back among the same characters after it: making a list moved the
   * caret to the start of the item in Chrome, so typing went in ahead of the
   * words (LV3-5).
   */
  function keepingSelection(fn) {
    return () => {
      const range = rangeInside();
      const at = range && [textOffset(range.startContainer, range.startOffset), textOffset(range.endContainer, range.endOffset)];
      fn();
      if (!at) return;
      const start = boundaryAt(at[0]);
      const end = boundaryAt(at[1]);
      if (!start || !end) return;
      const next = document.createRange();
      next.setStart(...start);
      next.setEnd(...end);
      const sel = selection();
      sel.removeAllRanges();
      sel.addRange(next);
    };
  }

  /**
   * Run an action on the remembered selection, then bring the bar up to date.
   * The page's layout hears `desk:rich-command` first and holds the part
   * (sheet-page-layout.js), taking its page breaks out before the action
   * changes what they split.
   */
  function act(fn) {
    el.dispatchEvent(new CustomEvent("desk:rich-command", { bubbles: true }));
    restore();
    fn();
    const range = rangeInside();
    if (range) lastRange = range.cloneRange();
    changed();
    refresh();
  }

  const closestIn = (node, selector) => {
    const start = node?.nodeType === 1 ? node : node?.parentElement;
    const found = start?.closest(selector) ?? null;
    return found && found !== editable && editable.contains(found) ? found : null;
  };

  /** Lists open above a node, inside the text. */
  function listDepth(node) {
    let depth = 0;
    for (let n = node?.nodeType === 1 ? node : node?.parentElement; n && n !== editable; n = n.parentElement) {
      if (n.nodeName === "UL" || n.nodeName === "OL") depth++;
    }
    return depth;
  }

  /** The items a range touches. */
  function itemsIn(range) {
    return Array.from(editable.querySelectorAll("li")).filter((li) => range.intersectsNode(li));
  }

  function currentBlockName() {
    const range = lastRange;
    if (!range) return "Paragraph";
    if (closestIn(range.startContainer, "blockquote")) return "Quotation";
    const block = closestIn(range.startContainer, "h2, h3");
    if (block?.nodeName === "H2") return "Heading";
    if (block?.nodeName === "H3") return "Subheading";
    return "Paragraph";
  }

  /* ── Blocks ──────────────────────────────────────────────────── */

  function unquote() {
    const range = rangeInside();
    const quote = closestIn(range?.startContainer, "blockquote");
    if (!quote) return;
    exec("outdent");
    if (!closestIn(rangeInside()?.startContainer, "blockquote") || !quote.isConnected) return;
    while (quote.firstChild) quote.before(quote.firstChild);
    quote.remove();
  }

  function setBlock(kind) {
    const inQuote = Boolean(closestIn(rangeInside()?.startContainer, "blockquote"));
    if (kind === "quote") {
      if (inQuote) unquote();
      else exec("formatBlock", "<blockquote>");
      return;
    }
    if (inQuote) unquote();
    exec("formatBlock", `<${kind}>`);
  }

  /** The paragraphs and headings a range touches. */
  function blocksIn(range) {
    return Array.from(editable.querySelectorAll("p, h2, h3, div")).filter((b) => range.intersectsNode(b));
  }

  function setAlign(value) {
    const range = rangeInside();
    if (!range) return;
    for (const block of blocksIn(range)) {
      if (value) block.setAttribute("data-align", value);
      else block.removeAttribute("data-align");
    }
  }

  function insertRule() {
    const range = rangeInside();
    let top = range?.startContainer ?? null;
    while (top && top.parentNode !== editable) top = top.parentNode;
    const hr = document.createElement("hr");
    const after = document.createElement("p");
    after.append(document.createElement("br"));
    if (!top) editable.append(hr, after);
    else if (top.nodeName === "P" && !top.textContent.trim() && !top.querySelector("hr")) top.replaceWith(hr, after);
    else top.after(hr, after);
    placeCaret(after, 0);
  }

  /* ── Lists ───────────────────────────────────────────────────── */

  function indent() {
    const range = rangeInside();
    const items = range ? itemsIn(range) : [];
    if (!items.length) return say("Put the cursor in a list item to indent it.");
    if (items.some((li) => listDepth(li) >= MAX_LIST_DEPTH)) return say("Lists nest three levels deep at most.");
    exec("indent");
  }

  function outdent() {
    const range = rangeInside();
    if (!range || !itemsIn(range).length) return say("Put the cursor in a list item to move it out.");
    exec("outdent");
  }

  /* ── The named styles ────────────────────────────────────────── */

  const hasStyleAttr = (span) => STYLE_KEYS.some((k) => span.hasAttribute(`data-${k}`));

  /** Take a span's wrapper away, keeping what is inside it. */
  function unwrap(node) {
    while (node.firstChild) node.before(node.firstChild);
    node.remove();
  }

  function keySpan(from, attr) {
    for (let n = from; n && n !== editable; n = n.parentElement) {
      if (n.nodeName === "SPAN" && n.hasAttribute(attr)) return n;
    }
    return null;
  }

  const hasContent = (fragment) => fragment.textContent !== "" || Boolean(fragment.querySelector("br"));

  /** Split `owner` so it holds only the text node `t` (and the markup around it). */
  function isolate(owner, t) {
    const before = document.createRange();
    before.setStart(owner, 0);
    before.setEndBefore(t);
    const head = before.extractContents();
    if (hasContent(head)) {
      const left = owner.cloneNode(false);
      left.append(head);
      owner.before(left);
    }
    const after = document.createRange();
    after.setStartAfter(t);
    after.setEnd(owner, owner.childNodes.length);
    const tail = after.extractContents();
    if (hasContent(tail)) {
      const right = owner.cloneNode(false);
      right.append(tail);
      owner.after(right);
    }
  }

  /** Cut the text nodes at the range's ends, so the range covers whole nodes. */
  function splitAtEnds(range) {
    const { endContainer, endOffset } = range;
    if (endContainer.nodeType === 3 && endOffset > 0 && endOffset < endContainer.length) endContainer.splitText(endOffset);
    const { startContainer, startOffset } = range;
    if (startContainer.nodeType === 3 && startOffset > 0 && startOffset < startContainer.length) {
      range.setStart(startContainer.splitText(startOffset), 0);
    }
  }

  function textNodesIn(range) {
    const root = range.commonAncestorContainer;
    if (root.nodeType === 3) return root.data ? [root] : [];
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.data || !range.intersectsNode(n)) continue;
      if (!n.data.trim() && /^(?:UL|OL|BLOCKQUOTE)$/.test(n.parentNode.nodeName)) continue;
      out.push(n);
    }
    return out;
  }

  function pruneEmpty() {
    for (const node of Array.from(editable.querySelectorAll("span, strong, em, u, s, sup, sub, a, b, i"))) {
      if (!node.textContent && !node.querySelector("br")) node.remove();
    }
  }

  /**
   * Give the selected text one of the named styles (`value` null for the
   * default), wrapping each text run in a span, or taking the attribute off the
   * spans that carry it. A span that also covers text outside the selection is
   * split first, so a size never compounds on a size. Returns false when
   * nothing is selected.
   */
  function styleSelection(key, value) {
    const range = rangeInside();
    if (!range || range.collapsed) return false;
    const attr = `data-${key}`;
    splitAtEnds(range);
    const texts = textNodesIn(range);
    if (!texts.length) return false;
    let lastWrap = null;
    for (const t of texts) {
      let handled = false;
      let from = t.parentElement;
      for (;;) {
        const owner = keySpan(from, attr);
        if (!owner) break;
        isolate(owner, t);
        if (value && !handled) {
          owner.setAttribute(attr, value);
          handled = true;
        } else {
          owner.removeAttribute(attr);
          if (!hasStyleAttr(owner)) {
            from = owner.parentElement;
            unwrap(owner);
            continue;
          }
        }
        from = owner.parentElement;
      }
      if (value && !handled) {
        if (lastWrap && lastWrap.nextSibling === t) lastWrap.append(t);
        else {
          lastWrap = document.createElement("span");
          lastWrap.setAttribute(attr, value);
          t.before(lastWrap);
          lastWrap.append(t);
        }
      }
    }
    pruneEmpty();
    const first = texts[0];
    const end = texts[texts.length - 1];
    const next = document.createRange();
    next.setStart(first, 0);
    next.setEnd(end, end.length);
    const sel = selection();
    sel.removeAllRanges();
    sel.addRange(next);
    return true;
  }

  /** The style value in force at the start of the selection, or null. */
  function styleAt(key) {
    if (!lastRange) return null;
    let node = lastRange.startContainer;
    if (node.nodeType === 1 && node.childNodes[lastRange.startOffset]) node = node.childNodes[lastRange.startOffset];
    const span = keySpan(node.nodeType === 1 ? node : node.parentElement, `data-${key}`);
    return span?.getAttribute(`data-${key}`) ?? null;
  }

  function clearFormatting() {
    const range = rangeInside();
    if (!range || range.collapsed) return say("Select some text to clear its formatting.");
    exec("removeFormat");
    for (const command of ["bold", "italic", "underline", "strikeThrough", "superscript", "subscript"]) {
      if (queryState(command)) exec(command);
    }
    for (const key of STYLE_KEYS) styleSelection(key, null);
  }

  /* ── Links ───────────────────────────────────────────────────── */

  const linkForm = make("form", "desk-rich-link");
  linkForm.hidden = true;
  linkForm.noValidate = true;
  linkForm.setAttribute("aria-label", "Link");
  const linkInput = make("input", "desk-rich-link__field");
  linkInput.type = "text";
  linkInput.id = `${idPrefix}-link`;
  linkInput.autocomplete = "off";
  linkInput.spellcheck = false;
  linkInput.placeholder = "Web address, email, or /page";
  linkInput.setAttribute("aria-label", "Link address");
  linkInput.setAttribute("aria-describedby", `${idPrefix}-link-error`);
  const linkApply = make("button", "desk-rich-link__button desk-rich-link__button--primary", "Apply");
  linkApply.type = "submit";
  const linkRemove = make("button", "desk-rich-link__button", "Remove");
  linkRemove.type = "button";
  const linkCancel = make("button", "desk-rich-link__button", "Cancel");
  linkCancel.type = "button";
  const linkError = make("p", "desk-rich-link__error");
  linkError.id = `${idPrefix}-link-error`;
  linkError.setAttribute("role", "alert");
  linkError.hidden = true;
  linkForm.append(linkInput, linkApply, linkRemove, linkCancel, linkError);

  function showLinkError(message) {
    linkError.hidden = !message;
    linkError.textContent = message ?? "";
    linkInput.setAttribute("aria-invalid", String(Boolean(message)));
  }

  function openLinkForm() {
    closeMenus();
    const range = rangeInside() ?? lastRange;
    if (range) lastRange = range.cloneRange();
    linkAnchor = closestIn(lastRange?.startContainer, "a");
    linkInput.value = linkAnchor?.getAttribute("href") ?? "";
    linkRemove.hidden = !linkAnchor;
    showLinkError(null);
    linkForm.hidden = false;
    showTools();
    linkInput.focus();
    linkInput.select();
  }

  function closeLinkForm() {
    linkForm.hidden = true;
    linkAnchor = null;
    showLinkError(null);
    showTools();
  }

  function setLink(href) {
    const range = rangeInside();
    if (!range) return;
    if (range.collapsed) {
      if (linkAnchor && editable.contains(linkAnchor)) linkAnchor.setAttribute("href", href);
      else exec("insertHTML", `<a href="${escAttr(href)}">${escText(href.replace(/^mailto:/i, ""))}</a>`);
    } else exec("createLink", href);
  }

  function removeLink() {
    const range = rangeInside();
    if (!range) return;
    const anchor = linkAnchor && editable.contains(linkAnchor) ? linkAnchor : closestIn(range.startContainer, "a");
    if (range.collapsed && anchor) {
      const whole = document.createRange();
      whole.selectNodeContents(anchor);
      const sel = selection();
      sel.removeAllRanges();
      sel.addRange(whole);
    }
    exec("unlink");
  }

  linkForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = linkInput.value.trim();
    if (!raw) {
      if (linkAnchor) {
        closeLinkForm();
        act(removeLink);
      } else showLinkError("Type an address, or choose Cancel.");
      return;
    }
    const href = normalizeAddress(raw);
    if (!href) {
      showLinkError("Use a web address, an email address, or a page on this site that starts with /.");
      linkInput.focus();
      return;
    }
    closeLinkForm();
    act(() => setLink(href));
  });
  linkRemove.addEventListener("click", () => {
    closeLinkForm();
    act(removeLink);
  });
  linkCancel.addEventListener("click", () => {
    closeLinkForm();
    act(() => {});
  });
  linkForm.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    closeLinkForm();
    act(() => {});
  });
  linkInput.addEventListener("input", () => {
    if (!linkError.hidden) showLinkError(null);
  });

  /* ── Menus ───────────────────────────────────────────────────── */

  function closeMenus() {
    if (openMenu) openMenu.close(false);
  }

  /**
   * The part of the window the editor can be seen in, in the screen's pixels:
   * its scrolling pane's box, cut to the window, or the window.
   */
  function visibleBand() {
    let band = { top: 0, bottom: window.innerHeight, left: 0, right: window.innerWidth };
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const { overflowY } = getComputedStyle(n);
      if (overflowY !== "auto" && overflowY !== "scroll") continue;
      const box = n.getBoundingClientRect();
      band = {
        top: Math.max(band.top, box.top),
        bottom: Math.min(band.bottom, box.bottom),
        left: Math.max(band.left, box.left),
        right: Math.min(band.right, box.right),
      };
      break;
    }
    return band;
  }

  /**
   * A menu opens under its button, or above it where there is more room
   * there, as tall as that room allows, and is kept within what can be seen
   * from side to side, EDGE pixels in. It hangs in the bar, so it shares the
   * bar's zoom (a scaled page draws its bar at true size: desk-sheet-page.css),
   * and is placed in the bar's own pixels: the screen's, divided by that scale.
   */
  function placeMenu(menu, button) {
    const frame = toolbar.getBoundingClientRect();
    const scale = toolbar.offsetWidth ? frame.width / toolbar.offsetWidth || 1 : 1;
    const own = (px) => px / scale;
    const band = visibleBand();
    const at = button.getBoundingClientRect();
    menu.style.maxWidth = `${Math.max(0, Math.floor(own(band.right - band.left - 2 * EDGE)))}px`;
    const below = band.bottom - at.bottom - EDGE;
    const above = at.top - band.top - EDGE;
    const up = menu.getBoundingClientRect().height > below && above > below;
    const room = up ? above : below;
    if (menu.getBoundingClientRect().height > room) menu.style.maxHeight = `${Math.max(0, Math.floor(own(room)))}px`;
    const { height, width } = menu.getBoundingClientRect();
    const top = up ? at.top - 2 - height : at.bottom + 2;
    const left = Math.max(band.left + EDGE, Math.min(at.left, band.right - EDGE - width));
    menu.style.top = `${own(top - frame.top) - toolbar.clientTop}px`;
    menu.style.left = `${own(left - frame.left) - toolbar.clientLeft}px`;
  }

  /** The chevron after a menu button's words (Featherboa's "down"). */
  const chevron = () => iconNode("down", { size: 16, className: "icon desk-rich-tool__chevron" });

  /** A line can be chosen: not one that says why it can't. */
  const usable = (row) => row.getAttribute("aria-disabled") !== "true";

  /**
   * A bar button that opens a menu (SH-10, SH-11). Its lines come in
   * `columns`, side by side, each a list of sections (a section's lines under
   * its label, a group to a screen reader), with an optional `foot`, a row
   * under the columns. A line is `{ label, role, checked?, why?, pick,
   * sample?, fontSample?, look? }`: `role` "radio", "check", or "command";
   * `checked()` and `why()` (why it can't be used now, or null) are read as
   * the menu opens, from the text around the remembered selection.
   * Up and Down go through the lines that can be used, in order, and around;
   * Left and Right go to the next column, at the same place or the nearest
   * line to it that can be used, or along the foot; Home and End; Escape
   * and Tab close it, back to its button.
   * @param {{ name: string, content: Node[], columns: { label?: string, items: object[] }[][],
   *   foot?: object[], label?: string, startAtChecked?: boolean }} spec
   *   `name` is the menu's; `label`, the button's when its words don't say
   *   all of it; `startAtChecked` opens on the checked line, not the first.
   */
  function menuButton({ name, content, columns, foot = [], label = null, startAtChecked = false }) {
    const button = make("button", "desk-rich-tool desk-rich-tool--menu");
    button.type = "button";
    if (label) button.setAttribute("aria-label", label);
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-expanded", "false");
    button.append(...content, chevron());
    const menuId = `${idPrefix}-menu-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`;
    let reasons = null;

    // Removing the menu while its focused item is inside it fires blur, and
    // the editor's focusout closes menus too. So the menu leaves openMenu
    // before it leaves the page, and that nested close finds nothing to do.
    // Removed in the other order, the second remove() threw NotFoundError and
    // the item's pick() never ran: Paragraph style, Text alignment and Style
    // applied nothing (Audit 5, SH5-1).
    // Going back to the button, focus moves there before the menu goes: with
    // focus dropped to the page and no menu open, the bar is hidden
    // (desk.css), and a hidden button can't take focus, so Escape and Tab
    // left focus on the page and the bar gone (Phase 11b).
    function close(refocus) {
      if (openMenu?.button !== button) return;
      const { menu } = openMenu;
      openMenu = null;
      if (refocus) button.focus();
      reasons?.destroy();
      reasons = null;
      menu.remove();
      button.setAttribute("aria-expanded", "false");
      button.removeAttribute("aria-controls");
      showTools();
    }

    /** One line, its state read now. */
    function line(item, i) {
      const row = make("button", "desk-rich-menu__item");
      row.type = "button";
      row.tabIndex = -1;
      row.setAttribute("role", { radio: "menuitemradio", check: "menuitemcheckbox" }[item.role] ?? "menuitem");
      if (item.role === "radio" || item.role === "check") row.setAttribute("aria-checked", String(Boolean(item.checked?.())));
      if (item.sample) {
        const swatch = make("span", "desk-rich-sample", "Aa");
        swatch.setAttribute("aria-hidden", "true");
        for (const [k, v] of Object.entries(item.sample)) swatch.setAttribute(`data-${k}`, v);
        row.append(swatch);
      }
      const text = make("span", "desk-rich-menu__text desk-title__label", item.label);
      if (item.fontSample) text.setAttribute("data-font", item.fontSample);
      if (item.look) text.classList.add(`desk-rich-menu__text--${item.look}`);
      row.append(text);
      const why = item.why?.() ?? null;
      if (why) {
        const hint = make("span", "desk-title__hint", why);
        hint.id = `${menuId}-why-${i}`;
        row.append(hint);
        row.setAttribute("aria-disabled", "true");
        row.setAttribute("aria-describedby", hint.id);
      }
      row.addEventListener("click", () => {
        if (!usable(row)) return;
        close(false);
        item.pick();
      });
      return row;
    }

    function open() {
      closeMenus();
      closeLinkForm();
      const menu = make("div", "desk-rich-menu");
      menu.id = menuId;
      menu.setAttribute("role", "menu");
      menu.setAttribute("aria-label", name);
      const wide = columns.length > 1;
      if (wide) menu.classList.add("desk-rich-menu--columns");
      let n = 0;
      /** Each column's lines, top to bottom. */
      const lanes = columns.map((column) => {
        const host = wide ? make("div", "desk-rich-menu__column") : menu;
        if (wide) {
          host.setAttribute("role", "none");
          menu.append(host);
        }
        const lane = [];
        for (const section of column) {
          let into = host;
          if (section.label) {
            into = make("div", "desk-rich-menu__group");
            into.setAttribute("role", "group");
            into.setAttribute("aria-label", section.label);
            const heading = make("div", "desk-rich-menu__label", section.label);
            heading.setAttribute("aria-hidden", "true");
            into.append(heading);
            host.append(into);
          }
          for (const item of section.items) {
            const row = line(item, n++);
            into.append(row);
            lane.push(row);
          }
        }
        return lane;
      });
      const footLine = foot.map((item) => line(item, n++));
      if (footLine.length) {
        const row = make("div", "desk-rich-menu__foot");
        row.setAttribute("role", "none");
        row.append(...footLine);
        menu.append(row);
      }
      const rows = [...lanes.flat(), ...footLine];

      /** Where Left or Right leads from `row`: along the foot, or to the next column's line at its place. */
      function sideways(row, step) {
        const ring = (list, i) => list[(i + step + list.length) % list.length];
        if (footLine.includes(row)) {
          const live = footLine.filter(usable);
          return ring(live, live.indexOf(row));
        }
        const c = lanes.findIndex((lane) => lane.includes(row));
        if (c < 0 || lanes.length < 2) return null;
        const lane = ring(lanes, c);
        const at = Math.min(lanes[c].indexOf(row), lane.length - 1);
        for (let d = 0; d < lane.length; d++) {
          for (const k of [at + d, at - d]) {
            if (lane[k] && usable(lane[k])) return lane[k];
          }
        }
        return null;
      }

      toolbar.append(menu);
      button.setAttribute("aria-expanded", "true");
      button.setAttribute("aria-controls", menuId);
      openMenu = { button, menu, close };
      reasons = describeUnavailable(menu, { id: `${menuId}-unavailable` });
      showTools();
      placeMenu(menu, button);

      const live = rows.filter(usable);
      const start = (startAtChecked && live.find((r) => r.getAttribute("aria-checked") === "true")) || live[0];
      start?.focus({ preventScroll: true });
      start?.scrollIntoView({ block: "nearest" });

      menu.addEventListener("keydown", (e) => {
        if (e.key === "Escape" || e.key === "Tab") {
          e.preventDefault();
          e.stopPropagation();
          close(true);
          return;
        }
        const now = rows.filter(usable);
        const i = now.indexOf(document.activeElement);
        let to = null;
        if (e.key === "ArrowDown") to = now[(i + 1) % now.length];
        else if (e.key === "ArrowUp") to = now[i < 0 ? now.length - 1 : (i - 1 + now.length) % now.length];
        else if (e.key === "Home") to = now[0];
        else if (e.key === "End") to = now[now.length - 1];
        else if (e.key === "ArrowRight" || e.key === "ArrowLeft") to = sideways(document.activeElement, e.key === "ArrowRight" ? 1 : -1);
        else return;
        e.preventDefault();
        to?.focus();
      });
    }

    button.addEventListener("click", () => (openMenu?.button === button ? close(true) : open()));
    button.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      if (openMenu?.button !== button) open();
    });
    return button;
  }

  /* ── The bar ─────────────────────────────────────────────────── */

  const tools = [];
  const toggles = [];

  function addTool(button) {
    tools.push(button);
    toolbar.append(button);
    return button;
  }

  // The status line is the bar's top row, so a message moves none of its
  // buttons where the bar hangs from its foot (desk-sheet-page.css).
  toolbar.append(status);

  /**
   * A button for a browser command that is on or off (aria-pressed), its
   * word drawn in its own style; `shortcut` is its key, in a tip and to a
   * screen reader.
   */
  function toggleButton(name, command, shortcut, look) {
    const button = make("button", `desk-rich-tool desk-rich-tool--${look}`, name);
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    setTip(button, `${name} (${shortcut})`);
    button.setAttribute("aria-keyshortcuts", shortcut.replace("Ctrl", "Control"));
    button.addEventListener("click", () => act(() => exec(command)));
    toggles.push({ button, command });
    return addTool(button);
  }

  // 1. Bold and Italic, each its word in its own style.
  toggleButton("Bold", "bold", "Ctrl+B", "bold");
  toggleButton("Italic", "italic", "Ctrl+I", "italic");

  // 2. Link: its icon and its word, since an icon keeps its word.
  const linkButton = make("button", "desk-rich-tool");
  linkButton.type = "button";
  linkButton.append(iconNode("link", { size: 16 }), make("span", "desk-rich-tool__text", "Link"));
  setTip(linkButton, "Link (Ctrl+K)");
  linkButton.setAttribute("aria-keyshortcuts", "Control+K");
  linkButton.addEventListener("click", openLinkForm);
  addTool(linkButton);

  // 3. Paragraph ▾: the block's name over hidden copies of all four, so the
  // button is as wide as the widest and keeps its width as the cursor moves.
  const BLOCKS = [
    { label: "Paragraph", value: "p" },
    { label: "Heading", value: "h2" },
    { label: "Subheading", value: "h3" },
    { label: "Quotation", value: "quote" },
  ];
  const blockLabel = make("span", "desk-rich-tool__text", "Paragraph");
  const blockWords = make("span", "desk-rich-tool__words");
  blockWords.append(blockLabel);
  for (const block of BLOCKS) {
    const room = make("span", "desk-rich-tool__room", block.label);
    room.setAttribute("aria-hidden", "true");
    blockWords.append(room);
  }
  const blockButton = addTool(
    menuButton({
      name: "Paragraph style",
      label: "Paragraph style: Paragraph",
      content: [blockWords],
      startAtChecked: true,
      columns: [
        [
          {
            items: BLOCKS.map((block) => ({
              label: block.label,
              role: "radio",
              checked: () => block.label === currentBlockName(),
              pick: () => act(() => setBlock(block.value)),
            })),
          },
        ],
      ],
    }),
  );

  // 4. List ▾
  /** The remembered selection, while it is in the text. */
  const remembered = () => (lastRange && editable.contains(lastRange.commonAncestorContainer) ? lastRange : null);
  /** The list nearest the cursor, or null. */
  const listAt = () => closestIn(remembered()?.startContainer, "ul, ol");
  /** The list items the remembered selection touches. */
  const itemsAt = () => (remembered() ? itemsIn(remembered()) : []);
  const listCommand = (command) => () => act(keepingSelection(() => exec(command)));
  addTool(
    menuButton({
      name: "List",
      content: [make("span", "desk-rich-tool__text", "List")],
      columns: [
        [
          {
            items: [
              { label: "Bulleted list", role: "check", checked: () => listAt()?.nodeName === "UL", pick: listCommand("insertUnorderedList") },
              { label: "Numbered list", role: "check", checked: () => listAt()?.nodeName === "OL", pick: listCommand("insertOrderedList") },
              {
                label: "Indent",
                role: "command",
                why: () => {
                  const items = itemsAt();
                  if (!items.length) return "Only in a list";
                  return items.some((li) => listDepth(li) >= MAX_LIST_DEPTH) ? "Three levels at most" : null;
                },
                pick: () => act(indent),
              },
              { label: "Outdent", role: "command", why: () => (itemsAt().length ? null : "Only in a list"), pick: () => act(outdent) },
            ],
          },
        ],
      ],
    }),
  );

  // 5. More formatting ▾: four columns (the marks and alignment; font and
  // size; text color; background), then a horizontal line and clearing.
  const MARKS = [
    { label: "Underline", command: "underline", tags: "u", look: "underline" },
    { label: "Strikethrough", command: "strikeThrough", tags: "s, strike, del", look: "strike" },
    { label: "Superscript", command: "superscript", tags: "sup" },
    { label: "Subscript", command: "subscript", tags: "sub" },
  ];
  const ALIGNS = [{ label: "Left", value: null }, ...ALIGNMENTS.map((v) => ({ label: ALIGN_LABELS[v] ?? v, value: v }))];
  const alignAt = () => closestIn(remembered()?.startContainer, "p, h2, h3, div")?.getAttribute("data-align") ?? null;
  /** One of the named styles as a section of radio lines, its default named too. */
  function styleSection(key) {
    const [defaultLabel, defaultAt] = STYLE_DEFAULTS[key];
    const items = SPAN_STYLES[key].map((value) => ({
      label: STYLE_LABELS[key][value] ?? value,
      value,
      ...(key === "font" ? { fontSample: value } : {}),
      ...(key === "color" || key === "mark" ? { sample: { [key]: value } } : {}),
    }));
    // The default font is named and drawn too, in the text's own face ("default" is a sample's, never a sheet's).
    items.splice(defaultAt, 0, { label: defaultLabel, value: null, ...(key === "font" ? { fontSample: "default" } : {}) });
    return {
      label: STYLE_GROUP_NAMES[key],
      items: items.map((item) => ({
        ...item,
        role: "radio",
        checked: () => styleAt(key) === item.value,
        pick: () =>
          act(() => {
            if (!styleSelection(key, item.value)) say("Select some words first, then choose a style.");
          }),
      })),
    };
  }
  addTool(
    menuButton({
      name: "More formatting",
      content: [make("span", "desk-rich-tool__text", "More formatting")],
      columns: [
        [
          {
            items: MARKS.map((mark) => ({
              label: mark.label,
              role: "check",
              look: mark.look,
              checked: () => Boolean(closestIn(remembered()?.startContainer, mark.tags)),
              pick: () => act(() => exec(mark.command)),
            })),
          },
          {
            label: "Alignment",
            items: ALIGNS.map((align) => ({
              label: align.label,
              role: "radio",
              checked: () => alignAt() === align.value,
              pick: () => act(() => setAlign(align.value)),
            })),
          },
        ],
        [styleSection("font"), styleSection("size")],
        [styleSection("color")],
        [styleSection("mark")],
      ],
      foot: [
        { label: "Horizontal line", role: "command", pick: () => act(insertRule) },
        {
          label: "Clear formatting",
          role: "command",
          why: () => (remembered() && !remembered().collapsed ? null : "Select words first"),
          pick: () => act(clearFormatting),
        },
      ],
    }),
  );

  /* The roving tab stop. */
  let rove = 0;
  function setRove(i) {
    rove = i;
    tools.forEach((b, n) => {
      b.tabIndex = n === i ? 0 : -1;
    });
  }
  setRove(0);
  toolbar.addEventListener("focusin", (e) => {
    const i = tools.indexOf(e.target);
    if (i >= 0 && i !== rove) setRove(i);
  });
  toolbar.addEventListener("keydown", (e) => {
    const i = tools.indexOf(e.target);
    if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") {
      // Back to the text, where the reader was (SH-14).
      e.preventDefault();
      e.stopPropagation();
      restore();
      return;
    }
    let to = null;
    if (e.key === "ArrowRight") to = (i + 1) % tools.length;
    else if (e.key === "ArrowLeft") to = (i - 1 + tools.length) % tools.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = tools.length - 1;
    if (to === null) return;
    e.preventDefault();
    tools[to].focus();
  });

  // Ctrl+Z on a bar button or a menu line undoes the typing, as it would in
  // the text: the desk's own undo stands down anywhere in the editor (BA74).
  toolbar.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.target.closest("input")) return;
    const key = e.key.toLowerCase();
    const command = key === "z" ? (e.shiftKey ? "redo" : "undo") : key === "y" && !e.shiftKey ? "redo" : null;
    if (!command) return;
    e.preventDefault();
    closeMenus();
    act(() => exec(command));
  });

  /** Keep the selection in the text while a bar, menu, or link form button is pressed. */
  el.addEventListener("mousedown", (e) => {
    if (editable.contains(e.target) || e.target.closest("input")) return;
    const range = rangeInside();
    if (range) lastRange = range.cloneRange();
    e.preventDefault();
  });

  /**
   * Bring Bold's and Italic's pressed states and the block's name up to date.
   * The menus read their lines' states as they open.
   */
  function refresh() {
    const inside = Boolean(rangeInside());
    for (const { button, command } of toggles) {
      const pressed = String(inside && queryState(command));
      if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
    }
    // Every letter typed brings a selectionchange, and so this: its words
    // are set in place (setWords), or each letter is an undo of its own.
    const name = currentBlockName();
    setWords(blockLabel, name);
    // The visible word is in the name, whatever it says now (2.5.3; XA8-5).
    const label = `Paragraph style: ${name}`;
    if (blockButton.getAttribute("aria-label") !== label) blockButton.setAttribute("aria-label", label);
  }

  function onSelectionChange() {
    const range = rangeInside();
    if (!range) return;
    lastRange = range.cloneRange();
    refresh();
  }
  document.addEventListener("selectionchange", onSelectionChange);

  function onOutsidePress(e) {
    if (!openMenu) return;
    if (openMenu.menu.contains(e.target) || openMenu.button.contains(e.target)) return;
    openMenu.close(false);
  }
  document.addEventListener("mousedown", onOutsidePress, true);

  /* ── The text ────────────────────────────────────────────────── */

  load(html);

  editable.addEventListener("focus", prepareCommands);

  editable.addEventListener("input", () => {
    // Emptied entirely: give typing a paragraph to land in.
    const only = editable.childNodes.length === 1 ? editable.firstChild : null;
    if (!editable.firstChild || only?.nodeName === "BR") {
      editable.innerHTML = EMPTY_BLOCK;
      placeCaret(editable.firstChild, 0);
    }
    changed();
  });

  editable.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
    const key = e.key.toLowerCase();
    const commands = { b: "bold", i: "italic", u: "underline" };
    if (commands[key]) {
      e.preventDefault();
      act(() => exec(commands[key]));
    } else if (key === "k") {
      e.preventDefault();
      openLinkForm();
    }
  });

  /** Put pasted or dropped text in at the selection, read the way a paste is (BA68, BA71). */
  function insertTransfer(data) {
    let clean = pastedSheetHtml(data.getData("text/html"));
    if (!clean) clean = sanitizeSheetHtml(plainToHtml(data.getData("text/plain")));
    if (!clean) return;
    prepareCommands();
    const inner = singleParagraphInner(clean);
    if (!exec("insertHTML", inner ?? clean)) exec("insertText", data.getData("text/plain"));
  }

  editable.addEventListener("paste", (e) => {
    const data = e.clipboardData;
    if (!data) return;
    e.preventDefault();
    insertTransfer(data);
  });

  // Files dropped on the text would open or embed; the format holds no images.
  editable.addEventListener("dragover", (e) => {
    if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
  });
  // Text dropped from elsewhere goes in as a paste does, so its colors, fonts
  // and images never show only to vanish on reload (BA73). Words dragged from
  // one of the sheet's own editors are left to the browser, which moves them.
  editable.addEventListener("dragstart", () => {
    draggingText = true;
  });
  editable.addEventListener("dragend", () => {
    draggingText = false;
  });
  editable.addEventListener("drop", (e) => {
    const data = e.dataTransfer;
    if (!data) return;
    if (data.files?.length) {
      e.preventDefault();
      return;
    }
    if (draggingText || !(data.types.includes("text/html") || data.types.includes("text/plain"))) return;
    e.preventDefault();
    const at = caretAt(e.clientX, e.clientY);
    editable.focus();
    if (at && editable.contains(at.startContainer)) placeCaret(at.startContainer, at.startOffset);
    else if (!rangeInside()) caretToEnd();
    insertTransfer(data);
  });

  el.addEventListener("focusout", (e) => {
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;
    closeMenus();
    if (dirty) emit();
    // Focus left with a mouse press: keep the bar until the press and its
    // click are over, so nothing below slides up under the pointer meanwhile.
    if (!pointerDown || leaving) return;
    leaving = true;
    showTools();
    const done = () => {
      document.removeEventListener("pointerup", done, true);
      document.removeEventListener("pointercancel", done, true);
      setTimeout(() => {
        leaving = false;
        showTools();
      }, 0);
    };
    document.addEventListener("pointerup", done, true);
    document.addEventListener("pointercancel", done, true);
  });

  // The text first, then the bar (its status line inside it) and the link
  // form, so Tab goes from the text to the bar (SH5-6, SH-14).
  el.append(editable, toolbar, linkForm);

  return {
    el,
    /** Replace the content (sanitized). The caller does this only while the editor has no focus. */
    setHtml(next) {
      load(next);
      refresh();
    },
    /** Focus the text, at the selection the reader had or at the end. */
    focus() {
      restore();
    },
    /** Whether focus is anywhere inside the editor, its bar, menus, and link form included. */
    hasFocus() {
      return el.contains(document.activeElement);
    },
    /** Report a pending change now. */
    flush() {
      if (dirty) emit();
    },
    /**
     * The text as it stands, taken as reported: for a caller that saves it
     * itself (Keep mine, when another tab changed the part; S12, part 4).
     */
    take() {
      clearTimeout(timer);
      timer = 0;
      dirty = false;
      last = canon(editable.innerHTML);
      return last;
    },
    /** Report a pending change and let go of the page's listeners. */
    destroy() {
      if (dirty) emit();
      clearTimeout(timer);
      clearTimeout(statusTimer);
      closeMenus();
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("mousedown", onOutsidePress, true);
    },
  };
}
