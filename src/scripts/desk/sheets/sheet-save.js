// src/scripts/desk/sheets/sheet-save.js
//
// What "Save as ▸" in a sheet's More needs (STUDY-DESK-FIXES.md, E37; BVJ,
// 2026-11-06; sheet-row.js, "The sheet's row"): the copy shown as a document
// to open in another program, or the room's screens as slides. The Share
// dialog's "Export a sheet file (.md)" is the other kind of file, one for
// another Study. The groups and items are SAVE_GROUPS (desk-sheet-doc.mjs):
// "A document" and "Slides" (E37 phase B, sheet-slides.js); More draws them
// as its flyout. /sheets' toolbar had a menu of its own here until its list
// and editor went (Featherboa's Phase 13, SH-40).
//
// Each writer is loaded by a dynamic import only when its item is chosen, so
// the row's chunk carries no format. "PDF…" writes nothing: it runs Print
// (or, under Slides, prints the slides), and says to choose "Save as PDF" in
// the print window.

import { make } from "../dom.js";

/** Each format's writer, loaded when chosen: (doc, opts) => Promise<Uint8Array>. */
const WRITERS = {
  docx: () => import("../../../lib/desk-doc-docx.mjs").then((m) => m.docxFile),
  odt: () => import("../../../lib/desk-doc-odt.mjs").then((m) => m.odtFile),
  rtf: () => import("../../../lib/desk-doc-rtf.mjs").then((m) => m.rtfFile),
  // Slides take the deck sheet-slides.js reads, not the document model.
  pptx: () => import("../../../lib/desk-slides-pptx.mjs").then((m) => m.pptxFile),
  odp: () => import("../../../lib/desk-slides-odp.mjs").then((m) => m.odpFile),
};

/** How many pixels a module of a code to scan is drawn at in the PNG. */
const CODE_SCALE = 8;

/**
 * An SVG with a width and height of its own, as an image to draw: one with
 * only a viewBox has no size, which some browsers (Firefox has) refuse to
 * draw on a canvas (DK3-6).
 */
export function sizedSvg(svg, pixels) {
  return /^<svg\b[^>]*\bwidth=/.test(svg) ? svg : svg.replace(/^<svg\b/, `<svg width="${pixels}" height="${pixels}"`);
}

/** A code's SVG (qrSvg's) as PNG bytes, drawn on a canvas: { png, pixels }. */
export async function codePng(svg) {
  const modules = Number(svg.match(/viewBox="0 0 (\d+)/)?.[1]) || 41;
  const pixels = modules * CODE_SCALE;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sizedSvg(svg, pixels))}`;
  await img.decode();
  const canvas = make("canvas");
  canvas.width = pixels;
  canvas.height = pixels;
  const g = canvas.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, pixels, pixels);
  g.drawImage(img, 0, 0, pixels, pixels);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("The canvas made no PNG");
  return { png: new Uint8Array(await blob.arrayBuffer()), pixels };
}

/**
 * Each code block's PNG (`png`, `pixels`), drawn from the SVG the copy shows.
 * A code that can't be drawn is left out of the file, and counted in
 * `codesMissing`, so the status line can say so (DK3-6).
 */
export async function drawCodes(doc) {
  let missing = 0;
  for (const b of doc.blocks) {
    if (b.type !== "code" || !b.svg) continue;
    try {
      Object.assign(b, await codePng(b.svg));
    } catch (err) {
      missing += 1;
      console.error("Study: a code to scan couldn't be drawn for the file", err);
    }
  }
  if (missing) doc.codesMissing = missing;
  return doc;
}

/** What the status line adds when a code to scan was left out of a file (DK3-6). */
export const CODES_MISSING = "A code to scan couldn’t be drawn, so the file leaves it out.";

/** A file the reader's browser saves (its downloads), as the share file is saved. */
export function download(bytes, type, name) {
  const a = make("a");
  a.href = URL.createObjectURL(new Blob([bytes], { type }));
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

/** The writer for a format: (doc, opts) => Promise<Uint8Array>. */
export async function writerFor(id) {
  const load = WRITERS[id];
  if (!load) throw new Error(`No writer for ${id}`);
  return load();
}
