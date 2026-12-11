// src/lib/desk-sheet-share.mjs
//
// Sharing a sheet without a server (STUDY-DESK.md, S8; "Order of work", 3k;
// STUDY-DESK-FORMAT.md, "Sharing a sheet"). A shared sheet travels whole,
// either in a link's fragment, the part after the `#` that a browser never
// sends to a server, or in a Markdown file that carries the same data on its
// last line. Nothing is stored anywhere but in the link or the file.
//
//   https://litbible.net/sheets/#share1.<data>
//
// `<data>` is the shared sheet as JSON, compressed with raw DEFLATE and
// written in base64url. The shared sheet is the sheet's own fields and
// modules, less what means nothing to anyone else: the record's own fields
// (id, client, times, labels), each module's id, and the passages' comparison
// copies (`verseCopy`, which hold scripture and are compared with nothing on
// the other side). A participant share also leaves out the parts marked
// Leader only, the questions' answers, each part's planned minutes and the
// editor's prompts, and every part of a type this version doesn't know (whose
// fields it can't vouch for), so the link can go to the room.
//
// A participant share may also say `answerKey: true` (E122; BVJ, 2026-11-12):
// the sharer chose "Include the answer key", so the page that opens the share
// shows the key as the participant's copy's last page. It is a display
// instruction, never data: the key is still built from the passages' blanks,
// whose words every share carries (a blank *is* its words, and they are the
// LIT's own text, so no share could keep them back). It is never part of a
// sheet record, so importing the sheet drops it.
//
// Opening one never trusts it: the data is decompressed with a ceiling (a
// small link can't grow into something huge), parsed, rebuilt as a sheet
// record with fresh ids, its formatted text sanitized (cleanSheetText), and
// put through the same check a sheet must pass to be saved (validateSheet).
// Sanitized first, so text written in a canonical form that differs in a
// detail is rewritten, not refused (DI6-1). Its formatted text is sanitized
// again when shown, as every sheet's is (sheetHtmlForShow).
//
// Pure apart from CompressionStream and DecompressionStream, which browsers
// and Node both provide; no DOM, no storage. Each function that needs an id,
// a clock or a client takes them from the caller's `ctx`, as createRecord does.

import { bookKeyToLabel } from "../data/books.js";
import { createRecord, newId as freshId, validateRecord } from "./desk-records.mjs";
import { MODULE_TYPES, SHEET_FORMAT, SHEET_LIMITS, SHEET_TEXT_SIZE, SHEET_TEXT_SIZES, cleanSheetText, sheetTextSize } from "./desk-sheet-format.mjs";

/** The fragment's prefix: "share", then the share format's version, then a dot. */
export const SHARE_PREFIX = "share1.";
/** The page a shared link opens. */
export const SHARE_PATH = "sheets/";
/** What a share holds: everything, or the participant copy's parts only. */
export const SHARE_SCOPES = Object.freeze(["leader", "participant"]);
/**
 * The longest link offered as a code to scan. A QR code holds about 2,900
 * characters at its lowest error correction, but past about 1,000 its squares
 * get too small to scan from a printed page or a screen across a table.
 */
export const QR_LINK_LIMIT = 1000;
/**
 * The file's data line: an HTML comment, so a Markdown viewer shows nothing of
 * it. Whitespace inside the data is allowed and removed, since an email client
 * may fold a long line (BA87). The file writes its data line last, so the last
 * match is the one taken (BA80). The data's characters and the whitespace
 * between them are matched as separate runs, never one class with `\s` in
 * it, which would retry the closing `\s*-->` at every space (quadratic on a
 * crafted file).
 */
const DATA_LINE = /<!--\s*lit-sheet\s+(share1\.[A-Za-z0-9_-]*(?:\s+[A-Za-z0-9_-]+)*)\s*-->/g;
/** A data line's opener, to tell a damaged data line from a file with none. */
const DATA_OPENER = /<!--\s*lit-sheet\b/;
/** Decompressed data larger than this is refused (the sheet limit with room for JSON's own). */
const MAX_JSON_BYTES = SHEET_LIMITS.bytes * 2;
/**
 * The longest a file read for its data line may be, in bytes (SEC3-4): a
 * share's data is at most about 1.4 MB of base64 (MAX_JSON_BYTES deflated),
 * and the Markdown around it is a sheet's text, so a file past this holds
 * no sheet this page could open, and isn't read into memory at all.
 */
export const MAX_SHARE_FILE_BYTES = 4 * 1024 * 1024;
/** The longest data line that could decompress within MAX_JSON_BYTES (base64 of it, with room for deflate's framing). */
const MAX_FRAGMENT_LENGTH = SHARE_PREFIX.length + Math.ceil(((MAX_JSON_BYTES + 4096) * 4) / 3);

/**
 * Module fields that never travel: a part's id and its time (`editedAt`,
 * sheetFormat 2's stamp for the merge), since a share starts a new sheet,
 * and the verses' copy, which the reader's own text gives back.
 */
const DROP = new Set(["id", "editedAt", "verseCopy", "verseCopyAsOf"]);
/**
 * Module fields a participant share leaves out besides: a part's planned
 * minutes (Audit 5, D #2) and the editor's prompts, which are for whoever
 * edits the sheet and never print (SEC6-3, LG6-9).
 */
const PARTICIPANT_DROP = new Set(["minutes", "prompt", "answerPrompt"]);

/* ── base64url ───────────────────────────────────────────────────────── */

function toBase64Url(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text) {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new ShareError("damaged");
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4);
  let bin;
  try {
    bin = atob(b64);
  } catch (_) {
    throw new ShareError("damaged");
  }
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/* ── Compression ─────────────────────────────────────────────────────── */

async function deflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Inflated bytes, refusing to read past `limit`. */
async function inflate(bytes, limit) {
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  const parts = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        reader.cancel().catch(() => {});
        throw new ShareError("too-large");
      }
      parts.push(value);
    }
  } catch (err) {
    if (err instanceof ShareError) throw err;
    throw new ShareError("damaged");
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/* ── Errors ──────────────────────────────────────────────────────────── */

/** Why a shared sheet can't be opened, in words for the reader. */
export const SHARE_ERRORS = Object.freeze({
  damaged: "This link or file is damaged, perhaps cut short when it was sent. Ask for it again.",
  "too-large": "This link or file holds more than a sheet can, so it wasn’t opened.",
  "not-a-sheet": "This link or file doesn’t hold a sheet from Study.",
  newer: "This sheet was shared from a newer version of the LIT. Reload the page to try again.",
  invalid: "This sheet couldn’t be read. Ask for it again.",
  "no-data": "This file doesn’t hold a shared sheet. A shared sheet’s file is a sheet file (.md), one saved with “Export sheet file (.md).”",
});

export class ShareError extends Error {
  /** @param {keyof typeof SHARE_ERRORS} code */
  constructor(code, detail = "") {
    super(SHARE_ERRORS[code] ?? SHARE_ERRORS.invalid);
    this.code = code;
    this.detail = detail;
  }
}

/* ── Making a share ──────────────────────────────────────────────────── */

function plainModule(m, scope) {
  const out = {};
  for (const [k, v] of Object.entries(m)) if (!DROP.has(k) && v !== undefined) out[k] = v;
  if (scope === "participant") {
    if (m.type === "question") out.answer = "";
    for (const k of PARTICIPANT_DROP) delete out[k];
  }
  return out;
}

/**
 * What a share of `sheet` holds, as a plain object: the shared sheet's JSON.
 *
 * @param {object} sheet a sheet record
 * @param {{ scope?: "leader" | "participant", answerKey?: boolean }} [opts]
 *   `answerKey`: a participant share that shows the answer key when opened
 *   (E122). Ignored on a leader share, whose version shows every answer.
 */
export function sharedSheet(sheet, { scope = "leader", answerKey = false } = {}) {
  if (sheet?.kind !== "sheet") throw new Error("desk-sheet-share: not a sheet");
  if (!SHARE_SCOPES.includes(scope)) throw new Error(`desk-sheet-share: unknown scope "${scope}"`);
  const modules = (sheet.modules ?? [])
    // A participant share has what the participant copy prints (modulesForCopy):
    // no Leader only part, and no part of a type this version doesn't know (BA81).
    .filter((m) => scope === "leader" || (m?.leaderOnly !== true && MODULE_TYPES.includes(m?.type)))
    .map((m) => plainModule(m, scope));
  const out = {
    lit: "sheet",
    sheetFormat: sheet.sheetFormat ?? SHEET_FORMAT,
    scope,
    title: sheet.title ?? "",
    subtitle: sheet.subtitle ?? "",
    template: sheet.template || "blank",
    contentVersion: sheet.contentVersion ?? "unversioned",
    modules,
  };
  if (sheet.commercial === true) out.commercial = true;
  // Written only when true, so a share without the key is byte for byte what it was.
  if (scope === "participant" && answerKey === true) out.answerKey = true;
  // The size the sheet prints at travels with it (E101); absent is the standard.
  if (sheetTextSize(sheet) !== SHEET_TEXT_SIZE) out.textSize = sheetTextSize(sheet);
  return out;
}

/** The fragment for `sheet` (without the `#`): "share1." and the data. */
export async function shareFragment(sheet, opts) {
  const json = JSON.stringify(sharedSheet(sheet, opts));
  return SHARE_PREFIX + toBase64Url(await deflate(new TextEncoder().encode(json)));
}

/** The whole link, on `origin` ("https://litbible.net"). */
export async function shareLink(sheet, { origin, base = "/", ...opts } = {}) {
  const root = String(base).replace(/\/?$/, "/");
  return `${origin}${root}${SHARE_PATH}#${await shareFragment(sheet, opts)}`;
}

/* ── An email ────────────────────────────────────────────────────────── */

/**
 * The longest email address (`mailto:`) offered, in characters (E301).
 * Chrome and Edge on Windows hand a longer one (past 2,048, its quotes
 * counted) to no program at all and open nothing, with no error to catch, so
 * one past this isn't offered on any computer: the same sheet behaves the
 * same everywhere, and Copy link carries the rest.
 */
export const MAILTO_LIMIT = 2000;

/**
 * A new email holding the link (E301; BVJ, 2026-12-09): its subject and
 * message, and the `mailto:` address that opens them in the reader's own
 * email program. It names no recipient, since the reader picks one there from
 * their own address book, and it is sent from their own account, so nothing
 * passes through the site. `fits` is whether the address is short enough to
 * offer (MAILTO_LIMIT). The message's lines end in CRLF, as a `mailto:` body's
 * must (RFC 6068).
 */
export function shareEmail(sheet, link) {
  const name = String(sheet?.title ?? "").trim() || "Untitled sheet";
  // The period goes inside the quote, and none follows a name that ends a sentence itself.
  const end = /[.?!…]$/.test(name) ? "" : ".";
  const subject = `A study sheet: “${name}”`;
  const body = `Here’s a study sheet from the LIT Bible, “${name}${end}” Open this link to see it:\n\n${link}\n`;
  const href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
  return { subject, body, href, fits: href.length <= MAILTO_LIMIT };
}

/* ── The file ────────────────────────────────────────────────────────── */

/**
 * A line of the reader's own words for the file's Markdown half (DK3-12): a
 * star, underscore, backquote or backslash can't start emphasis or code, a
 * line can't become a heading, a quotation or a list by how it begins, and
 * every `<` becomes `\<`, so typed HTML shows as text, as in the notebook's
 * Markdown (escapeBody, BA41; SEC6-1). A `<!--` becomes `&lt;!--` instead,
 * since `\<!--` would still read as a data line's opener (BA80). Linear in
 * the text's length (SEC6-2): the line-start pattern has one run of spaces
 * before the list stand-in and one after it, never two that trade characters.
 */
export function markdownLine(text) {
  return String(text ?? "")
    .replace(/[\\`*_]/g, "\\$&")
    .replace(/<(!--)?/g, (_, comment) => (comment ? "&lt;!--" : "\\<"))
    // At a line's start, or a list item's (plainText's stand-in, \u0001).
    .replace(/^([ \t]*)(\u0001[ \t]*)?([#>+-]|\d+(?=[.)]))/gm, (_, space, item = "", mark) =>
      /\d/.test(mark) ? `${space}${item}${mark}\\` : `${space}${item}\\${mark}`,
    );
}

/** `text` without the spaces and tabs that end its lines, in linear time (SEC6-2). */
function trimLineEnds(text) {
  return text
    .split("\n")
    .map((line) => {
      let end = line.length;
      while (end > 0 && (line[end - 1] === " " || line[end - 1] === "\t")) end--;
      return line.slice(0, end);
    })
    .join("\n");
}

// Stand-ins for the list marks and rules plainText writes itself, so they
// aren't escaped as the reader's own words are.
const ITEM = "\u0001";
const RULE_LINE = "\u0002";

/**
 * Formatted text as plain lines, for the human half of the file: Markdown,
 * paragraphs a blank line apart, a list item "- ", and the reader's own words
 * escaped (markdownLine), so they read as written in a Markdown viewer.
 */
export function plainText(html) {
  const text = String(html ?? "")
    .replace(/[\u0001\u0002]/g, "")
    .replace(/<li[^>]*>/gi, `\n${ITEM}`)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/li>/gi, "")
    .replace(/<\/(p|h2|h3|blockquote|ul|ol)>/gi, "\n\n")
    .replace(/<hr[^>]*>/gi, `\n\n${RULE_LINE}\n\n`)
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&amp;/g, "&");
  const md = markdownLine(text)
    .replace(/\u0001/g, "- ")
    .replace(/\u0002/g, "---")
    // A sheet's own text can't plant a data line in the file (BA80). markdownLine
    // already writes `<!--` this way; this holds whatever it does.
    .replace(/<!--/g, "&lt;!--");
  return trimLineEnds(md)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function passageLabel(m) {
  const end = m.endVerse ?? m.verse;
  return `${bookKeyToLabel(m.bookKey)} ${m.chapter}:${m.verse}${end > m.verse ? "–" + end : ""}`;
}

/** The parts of a shared sheet in words, one block each, for the file. */
function describeModules(modules) {
  const out = [];
  for (const m of modules) {
    const leader = m.leaderOnly ? " (Leader only)" : "";
    switch (m.type) {
      case "passage":
        out.push(`## ${passageLabel(m)}${leader}`);
        break;
      case "text": {
        const t = plainText(m.html);
        if (t) out.push(leader ? `${t}\n\n_(Leader only)_` : t);
        break;
      }
      case "question": {
        const q = plainText(m.html);
        if (q) out.push(`**Question${leader}:** ${q}`);
        const a = plainText(m.answer);
        if (a) out.push(`**Answer:** ${a}`);
        break;
      }
      case "keyTerms":
        out.push(`_Key terms box${leader}_`);
        break;
      default:
        break;
    }
  }
  return out;
}

/**
 * A Markdown file of the shared sheet: its title, its parts in words (the
 * passages by reference, never their text), how to open it, and the data on
 * its last line.
 */
export async function shareFile(sheet, opts = {}) {
  const shared = sharedSheet(sheet, opts);
  const fragment = await shareFragment(sheet, opts);
  const head = [`# ${markdownLine(shared.title.trim()) || "Untitled sheet"}`];
  if (shared.subtitle.trim()) head.push(markdownLine(shared.subtitle.trim()));
  const how =
    "A sheet made in Study on litbible.net. To open it, go to https://litbible.net/study/?sheets on a computer and choose “Import sheet file.” The passages are read from the LIT when it is opened, so they are named here, not quoted.";
  return [...head, "", how, "", ...describeModules(shared.modules).flatMap((b) => [b, ""]), `<!-- lit-sheet ${fragment} -->`, ""].join("\n");
}

/** A file name for the shared sheet's file. */
export function shareFileName(sheet) {
  const slug = String(sheet?.title ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${slug || "sheet"}.lit-sheet.md`;
}

/**
 * The fragment a shared sheet's file carries, or null when it has no data
 * line. Throws ShareError("damaged") when a data line is begun but can't be
 * read, so the reader is told to ask for the file again (BA87), and
 * ShareError("too-large") for a data line longer than any sheet's could be,
 * before it is kept anywhere (SEC3-4).
 */
export function fragmentInFile(text) {
  const str = String(text ?? "");
  let last = null;
  for (const m of str.matchAll(DATA_LINE)) last = m[1];
  if (last !== null) {
    const fragment = last.replace(/\s+/g, "");
    if (fragment.length > MAX_FRAGMENT_LENGTH) throw new ShareError("too-large");
    return fragment;
  }
  if (DATA_OPENER.test(str)) throw new ShareError("damaged");
  return null;
}

/* ── Opening a share ─────────────────────────────────────────────────── */

/** Whether a fragment (with or without its `#`) is a shared sheet's. */
export const isShareFragment = (fragment) => String(fragment ?? "").replace(/^#/, "").startsWith(SHARE_PREFIX);

/**
 * The shared sheet a fragment holds, as a sheet record ready to show (not
 * yet saved anywhere), with `scope` beside it, and `answerKey`: whether a
 * participant share asks for its answer key to be shown (E122). The sheet
 * record never holds that, so saving the sheet (copyOfShared) drops it.
 * Throws a ShareError.
 *
 * @param {string} fragment with or without its `#`
 * @param {{ now?: string, client: string, id?: string, newId?: () => string }} ctx
 * @returns {Promise<{ sheet: object, scope: "leader" | "participant", answerKey: boolean }>}
 */
export async function openShare(fragment, ctx) {
  const text = String(fragment ?? "").replace(/^#/, "");
  if (!text.startsWith(SHARE_PREFIX)) throw new ShareError("not-a-sheet");
  const bytes = await inflate(fromBase64Url(text.slice(SHARE_PREFIX.length)), MAX_JSON_BYTES);
  let data;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch (_) {
    throw new ShareError("damaged");
  }
  const scope = data.scope === "participant" ? "participant" : "leader";
  return { sheet: sheetFromShared(data, ctx), scope, answerKey: scope === "participant" && data.answerKey === true };
}

/** The shared sheet `data` as a sheet record with fresh ids. Throws a ShareError. */
export function sheetFromShared(data, { now, client, id, newId = freshId } = {}) {
  if (data?.lit !== "sheet" || !Array.isArray(data.modules)) throw new ShareError("not-a-sheet");
  if (!Number.isInteger(data.sheetFormat) || data.sheetFormat < 1) throw new ShareError("invalid", "sheetFormat");
  if (data.sheetFormat > SHEET_FORMAT) throw new ShareError("newer");
  const modules = data.modules.map((m) => {
    if (!m || typeof m !== "object" || Array.isArray(m)) throw new ShareError("invalid", "module");
    // What never travels is dropped here too, whatever a crafted share holds,
    // so a shared sheet is never flagged as changed (BA82).
    const rest = {};
    for (const [k, v] of Object.entries(m)) if (!DROP.has(k)) rest[k] = v;
    return { id: newId(), ...rest };
  });
  const fields = {
    sheetFormat: data.sheetFormat,
    title: typeof data.title === "string" ? data.title : "",
    subtitle: typeof data.subtitle === "string" ? data.subtitle : "",
    template: typeof data.template === "string" && data.template ? data.template : "blank",
    commercial: data.commercial === true,
    // A size this code doesn't offer is dropped, not refused: the sheet still opens.
    ...(SHEET_TEXT_SIZES.includes(data.textSize) && data.textSize !== SHEET_TEXT_SIZE ? { textSize: data.textSize } : {}),
    modules,
  };
  const contentVersion = typeof data.contentVersion === "string" ? data.contentVersion : "unversioned";
  // Sanitized before it is checked, as an import's sheets are (DI6-1), so the check refuses only
  // what sanitizing can't mend (a field that isn't text, a limit passed).
  const sheet = cleanSheetText(createRecord("sheet", fields, { now, client, contentVersion, id: id ?? newId() }));
  const problems = validateRecord(sheet);
  if (problems.length) throw new ShareError("invalid", problems.join("; "));
  return sheet;
}

/**
 * The shared sheet as the reader's own, to save: the same sheet with a fresh
 * id and fresh times, made by this client, so it is a new sheet in their
 * notebook and the sender's is untouched.
 */
export function copyOfShared(sheet, { now, client, contentVersion, id, newId = freshId } = {}) {
  const { id: _i, kind: _k, schema: _s, created: _c, modified: _m, client: _cl, contentVersion: cv, labels: _l, ...fields } = sheet;
  return createRecord("sheet", { ...fields, modules: fields.modules.map((m) => ({ ...m, id: newId() })) }, {
    now,
    client,
    contentVersion: contentVersion ?? cv,
    id: id ?? newId(),
  });
}
