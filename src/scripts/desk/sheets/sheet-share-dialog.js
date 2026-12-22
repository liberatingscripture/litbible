// src/scripts/desk/sheets/sheet-share-dialog.js
//
// The Share dialog (3k, S8; E122), and what it shares with the page around
// it: a row of choices, the copies' names as the dialog offers them, and the
// file buttons' words. A sheet's row in Study opens it (sheet-row.js,
// Featherboa's Phase 11c; /sheets' own page did too, until Phase 13). Its
// look is sheet-copy.css's.

import { iconNode } from "../../../lib/icons.mjs";
import { COPY_NAMES } from "../../../lib/desk-sheet-copy.mjs";
import { QR_LINK_LIMIT, shareEmail, shareFile, shareFileName, shareLink } from "../../../lib/desk-sheet-share.mjs";
import { qrSvg } from "../../../lib/qr-svg.mjs";
import { roomFor } from "../../window-room.js";
import { buttons, describe, make } from "../dom.js";
import { IMPORT_LABEL } from "./sheet-file.js";

const button = buttons("desk-sheet__btn");
const BASE = String(import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");

/**
 * The Share dialog's file button (E37; BVJ, 2026-11-06: "export", to set it
 * apart from Save as). Its messages read it from here, so it changes in one place.
 */
export const EXPORT_LABEL = "Export sheet file (.md)";
/** The command in Study that opens such a file (sheet-file.js; BVJ, 2026-11-06, pairing with Export). */
export { IMPORT_LABEL };
/** The Share dialog's button that opens a new email holding the link in the reader's own email program (E301). */
export const EMAIL_LABEL = "Email…";
/** Why Email… can't be used on a sheet whose link is too long for it (MAILTO_LIMIT, E301): shown under the buttons, and said on a press. */
export const EMAIL_TOO_LONG = "This sheet’s link is too long to email from here. Choose Copy link and paste it into an email instead.";

/** A radio group of choices under its legend, one of the dialog's rows. */
export function choices(name, legend, options, current, onChange) {
  const set = make("fieldset", "sheets-page__choice");
  set.append(make("legend", null, legend));
  for (const [value, label] of options) {
    const lab = make("label");
    const input = make("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    input.checked = value === current;
    input.addEventListener("change", () => { if (input.checked) onChange(value); });
    lab.append(input, document.createTextNode(` ${label}`));
    set.append(lab);
  }
  return set;
}

/** What the Share dialog's choices are called, the copies' own names (SH-21); a phone's forwarding choice uses them too. */
export const SHARE_SCOPE_NAMES = [
  ["participant", COPY_NAMES.participant],
  ["leader", COPY_NAMES.leader],
];

/**
 * The Share dialog's "Sends:" line (E122): what the choice in hand puts in
 * the link or the file, in one sentence. `blanks` is whether the
 * participant's copy has any blank to leave empty.
 */
export function shareSends({ scope, answerKey, blanks }) {
  if (scope === "leader") return "everything, with every answer and Leader only part. For someone who leads with you.";
  if (answerKey) return "the participant’s copy, and the answer key as its last page. No Leader only parts, and no answers to questions.";
  return blanks
    ? "the sheet with its blanks empty. No Leader only parts, and no answers to questions."
    : "the participant’s copy. No Leader only parts, and no answers to questions.";
}

/**
 * The Share dialog: a link (and its code, when it is short enough), an email
 * holding the link, or a file. `opener` takes focus back when it closes.
 * Returns the dialog, open.
 *
 * E122 (BVJ, 2026-11-12): the choice is a copy, the participant's (the
 * default; Audit 8 decision 5) or the leader's, and under the participant's
 * a box, "Include the answer key", which **always starts unchecked** and
 * never reads the page's "Add answer key": a key goes out only when the
 * sharer says so here. One tinted line, "Sends: …", says what the choice
 * puts in the link. Nothing here promises the blanks' answers stay back:
 * they are the LIT's own words and travel in every share, so the no-key
 * state says once that whoever imports the sheet can add the key.
 */
export function openShareDialog(sheet, opener) {
  const dialog = make("dialog", "sheets-page__dialog");
  dialog.setAttribute("aria-labelledby", "sheet-share-title");
  const h = make("h2", null, "Share this sheet");
  h.id = "sheet-share-title";
  let scope = "participant";
  let answerKey = false;
  // A key needs a blank the participant's copy prints: without one the
  // box and its note say nothing true, so neither shows.
  const blanks = (sheet.modules ?? []).some((m) => m?.type === "passage" && m.leaderOnly !== true && m.blanks?.length > 0);
  const scopeChoice = choices("sheet-share-scope", "What to share", SHARE_SCOPE_NAMES, scope, (v) => {
    scope = v;
    refresh();
  });
  const keyBox = make("label", "sheets-page__dialog-key");
  const keyInput = make("input");
  keyInput.type = "checkbox";
  keyInput.name = "sheet-share-key";
  keyInput.addEventListener("change", () => {
    answerKey = keyInput.checked;
    refresh();
  });
  keyBox.append(keyInput, document.createTextNode(" Include the answer key"));
  // Under the participant's copy, which it belongs to.
  scopeChoice.querySelector("label")?.after(keyBox);
  const keyHint = describe(keyInput, "Adds a last page with each blank’s answer by verse.");
  // What goes out, said again as the choice changes (a polite live region).
  const sends = make("p", "sheets-page__dialog-sends");
  sends.setAttribute("aria-live", "polite");
  const sendsText = make("span");
  sends.append(make("strong", null, "Sends: "), sendsText);
  const keyNote = make(
    "p",
    "sheets-page__dialog-note",
    "The blanks’ answers are words of the LIT, so anyone who imports the sheet can add the key themselves.",
  );
  // Why the link is long (E58; BVJ, 2026-11-08): a first link read as a few
  // hundred random characters.
  const note = make(
    "p",
    "sheets-page__dialog-note",
    "Anyone with the link can open the sheet. The link is long because the whole sheet is in it; litbible.net never sees or stores it.",
  );
  const copyLink = button("Copy link", "desk-sheet__btn desk-sheet__btn--primary");
  // E301 (BVJ, 2026-12-09): a new email in the reader's own email program,
  // with the subject and a line before the link written, and no one in To.
  // Nothing passes through the site, and it goes from the reader's account.
  const email = button(EMAIL_LABEL, "desk-sheet__btn desk-sheet__btn--tinted");
  // Shown, and Email… described by it, only while the link is too long for it.
  const emailNote = make("p", "sheets-page__dialog-note sheets-page__dialog-note--after", EMAIL_TOO_LONG);
  emailNote.id = "sheet-share-email-note";
  emailNote.hidden = true;
  const saveFile = button(EXPORT_LABEL, "desk-sheet__btn desk-sheet__btn--tinted");
  saveFile.title = `A sheet file (.md) of the sheet, which opens on another computer with “${IMPORT_LABEL}” in Study`;
  const saveFileHint = describe(saveFile, `A sheet file (.md) of the sheet, which opens on another computer with “${IMPORT_LABEL}” in Study.`);
  // Save as is the other kind of file (E37), and a PDF is there too: say where.
  const fileNote = make(
    "p",
    "sheets-page__dialog-note sheets-page__dialog-note--after",
    `A sheet file (.md) opens with “${IMPORT_LABEL}” in Study. For a Word document or a PDF, use Save as.`,
  );
  const status = make("p", "sheets-page__status");
  status.setAttribute("role", "status");
  const code = make("figure", "sheets-page__share-code");
  // A × in the corner as well as Cancel in the row (BVJ, 2026-11-06).
  const x = button(iconNode("close"), "lit-panel__close sheets-page__dialog-x");
  x.setAttribute("aria-label", "Close");
  const cancel = button("Cancel");
  const row = make("div", "sheets-page__dialog-actions");
  row.append(copyLink, email, saveFile, cancel);
  dialog.append(x, h, scopeChoice, sends, keyNote, note, row, emailNote, fileNote, status, code, saveFileHint, keyHint);
  document.body.append(dialog);

  /** What the link and the file are made with: the key only rides a participant's copy. */
  const opts = () => ({ scope, answerKey: scope === "participant" && answerKey });
  let link = "";
  let mail = null;
  let seq = 0;
  async function refresh() {
    const n = ++seq;
    const withKey = opts().answerKey;
    keyBox.hidden = scope !== "participant" || !blanks;
    keyNote.hidden = scope !== "participant" || !blanks || withKey;
    sendsText.textContent = shareSends({ scope, answerKey: withKey, blanks });
    // The line under the buttons spoke of the choice before this one.
    status.textContent = "";
    copyLink.disabled = true;
    email.disabled = true;
    try {
      const made = await shareLink(sheet, { origin: location.origin, base: BASE, ...opts() });
      if (n !== seq) return;
      link = made;
      mail = shareEmail(sheet, link);
    } catch (err) {
      console.error("Study: couldn't make the link", err);
      status.textContent = `The link couldn’t be made in this browser. Choose ${EXPORT_LABEL} instead.`;
      return;
    }
    copyLink.disabled = false;
    // Too long, Email… stays where it is and focusable, unavailable, and the
    // note under the buttons says why (as /search's "Add to sheet" does).
    email.disabled = false;
    const fits = mail.fits;
    if (fits) {
      email.removeAttribute("aria-disabled");
      email.removeAttribute("aria-describedby");
    } else {
      email.setAttribute("aria-disabled", "true");
      email.setAttribute("aria-describedby", emailNote.id);
    }
    emailNote.hidden = fits;
    // The code is the link's, so it is drawn again whenever the choice changes it.
    code.replaceChildren();
    if (link.length <= QR_LINK_LIMIT) {
      const img = make("img");
      img.alt = "A code for this link";
      img.width = 160;
      img.height = 160;
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg(link, { level: "L", title: "A code for this link" }))}`;
      code.append(img, make("figcaption", null, "Or scan this code to get the link."));
    } else if (link.length > 4000) {
      code.append(make("p", "sheets-page__dialog-note", "This sheet makes a long link, which some email programs cut short. A file is safer for a sheet this size."));
    }
  }
  copyLink.addEventListener("click", async () => {
    const withKey = opts().answerKey;
    try {
      await navigator.clipboard.writeText(link);
      status.textContent = `Link copied${withKey ? ", with the answer key" : ""}. Paste it into an email or a message.`;
    } catch (_) {
      status.textContent = `Your browser didn’t allow the copy. Choose ${EXPORT_LABEL} instead.`;
    }
  });
  email.addEventListener("click", () => {
    if (!mail) return;
    if (!mail.fits) {
      status.textContent = EMAIL_TOO_LONG;
      return;
    }
    // A link's own press, aimed at a new tab: one in this tab counts as
    // leaving Study, so a note editor holding words asks “Leave site?”
    // (Chromium, checked 2026-12-09), and an email site the reader set to
    // answer email links (Gmail, say) would open in Study's place. A browser
    // closes the new tab once an email program takes the address.
    const a = make("a");
    a.href = mail.href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.append(a);
    a.click();
    a.remove();
    // The page can't tell whether a program opened, so it says what should have.
    const withKey = opts().answerKey;
    status.textContent = `Your email program should open with the link in a new message${withKey ? ", with the answer key" : ""}. If nothing opened, choose Copy link and paste it into an email.`;
  });
  saveFile.addEventListener("click", async () => {
    const o = opts();
    try {
      const text = await shareFile(sheet, o);
      const a = make("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
      a.download = shareFileName(sheet);
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      status.textContent = `Saved ${a.download}${o.answerKey ? ", with the answer key" : ""}. Send it as an attachment.`;
    } catch (err) {
      console.error("Study: couldn't save the file", err);
      status.textContent = copyLink.disabled
        ? "The file couldn’t be made. The sheet is unchanged: try again in a moment."
        : "The file couldn’t be made. The sheet is unchanged: choose Copy link instead.";
    }
  });
  for (const b of [x, cancel]) b.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    dialog.remove();
    opener?.focus();
  });
  roomFor(dialog);
  dialog.showModal();
  // Open on the first choice, not the ×, so the dialog reads from "What to share" (SH5-17).
  scopeChoice.querySelector("input")?.focus();
  refresh();
  return dialog;
}
