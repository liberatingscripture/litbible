// src/scripts/verse-image.js
//
// "Share image" (audit X8, "Make an image" until E39): the verse menu and the selection panel draw the
// passage in the share-card design, in the reader's browser, and hand it on.
// The design and the typesetting rules are src/lib/verse-image.mjs; this file
// draws, and runs the button.
//
// One button that becomes the next question each time it's answered (owner,
// 2026-09-28): "Share image" → Ink or Paper → Square or Story → the phone's
// share sheet, or a download on a computer. A phone or tablet is told apart
// by its OS, or its touch screen where its browser passes for a computer's
// (isAppPlatform), not the screen width, the same test the app announcement
// uses.
//
// Nothing is stored and nothing leaves the device until the reader shares it.
//
// Safari only opens the share sheet from a tap that is still fresh, so both
// images for the chosen look are drawn while the size question is showing,
// and the last tap shares one that is already made. If a slow phone isn't
// done in time, the button asks for one more tap.

import {
  LOOKS,
  SIZES,
  WORDMARK,
  VERSE_FONT,
  REF_FONT,
  SANS_FONT,
  LINE_HEIGHT,
  fitRef,
  fitText,
  footLine,
  hangsInMargin,
  imageAddress,
  imageFileName,
  textTop,
} from "../lib/verse-image.mjs";
import { iconNode } from "../lib/icons.mjs";
import { labelOf } from "../lib/verse-actions.mjs";
import { isAppPlatform } from "./announcement-gate.js";

const EMBLEM_URL = "/images/lit-logo-2026-ring.svg";

let emblemReady = null;

/**
 * The faces and the emblem. The emblem loads once per page; the faces load
 * for the text about to be drawn (`sample`), since the site's faces are split
 * by character range and a canvas fetches none by itself (a transliteration's
 * ē comes from the Latin Extended file, which loads only for such a letter).
 * Both Source Sans 3 weights and Fraunces are asked for.
 */
async function loadAssets(sample) {
  if (!emblemReady) {
    const emblem = new Image();
    emblem.src = EMBLEM_URL;
    emblemReady = emblem.decode().then(
      () => emblem,
      () => null
    );
  }
  const fonts = [VERSE_FONT(40), REF_FONT(40), SANS_FONT(28)].map((f) =>
    document.fonts.load(f, sample).catch(() => null)
  );
  const [emblem] = await Promise.all([emblemReady, ...fonts]);
  return { emblem };
}

function measurer(ctx, font) {
  return (px) => {
    ctx.font = font(px);
    return (s) => ctx.measureText(s).width;
  };
}

/** Every character the image will draw, for the faces' character ranges. */
function faceSample({ text, ref, url }) {
  return `${text} ${ref} ${WORDMARK} ${imageAddress(url)}`;
}

let scratch = null;

/** The sizes this text fits, in the order they're offered. */
function sizesThatFit(text) {
  scratch ||= document.createElement("canvas").getContext("2d");
  return Object.keys(SIZES).filter(
    (key) => fitText(measurer(scratch, VERSE_FONT), text, SIZES[key]).fits
  );
}

/** Draw one image. `emblem` may be null (it failed to load): the rest still draws. */
function draw({ text, ref, address }, lookKey, sizeKey, emblem) {
  const spec = SIZES[sizeKey];
  const look = LOOKS[lookKey];
  const canvas = document.createElement("canvas");
  canvas.width = spec.W;
  canvas.height = spec.H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = look.bg;
  ctx.fillRect(0, 0, spec.W, spec.H);

  // The verse, centered in its box between the top and the foot line.
  const M = spec.margin;
  const set = fitText(measurer(ctx, VERSE_FONT), text, spec);
  const lineH = set.px * LINE_HEIGHT;
  const top = textTop(spec);
  const y = top + Math.max(0, (spec.bottom - top - set.lines.length * lineH) / 2);

  ctx.font = VERSE_FONT(set.px);
  ctx.fillStyle = look.text;
  let baseline = y + set.px * 0.92;
  for (const line of set.lines) {
    let x = M + line.indent;
    if (hangsInMargin(line.text)) x -= ctx.measureText(line.text[0]).width;
    ctx.fillText(line.text, x, baseline);
    baseline += lineH;
  }

  // The foot line: the emblem and the reference at the left; the name over
  // the address, right-aligned, at the right.
  const small = footLine(spec).right.px;
  ctx.font = SANS_FONT(small);
  const rightW = Math.max(ctx.measureText(WORDMARK).width, ctx.measureText(address).width);
  const refPx = fitRef(measurer(ctx, REF_FONT), ref, spec, rightW);
  const foot = footLine(spec, { refPx });
  if (emblem) ctx.drawImage(emblem, foot.emblem.x, foot.emblem.y, foot.emblem.size, foot.emblem.size);
  ctx.font = REF_FONT(foot.ref.px);
  ctx.fillStyle = look.text;
  ctx.fillText(ref, foot.ref.x, foot.ref.y);
  ctx.font = SANS_FONT(small);
  ctx.fillStyle = look.quiet;
  ctx.textAlign = "right";
  ctx.fillText(WORDMARK, foot.right.x, foot.right.nameY);
  ctx.fillText(address, foot.right.x, foot.right.addressY);
  ctx.textAlign = "left";

  return canvas;
}

function toBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      canvas.width = canvas.height = 0; // let a phone have the memory back
      resolve(blob);
    }, "image/png");
  });
}

function download(blob, name) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 30000);
}

/** "shared", "cancelled", "stale" (the tap was too old), or "failed". */
async function share(file, text) {
  try {
    await navigator.share({ files: [file], text });
    return "shared";
  } catch (err) {
    if (err?.name === "AbortError") return "cancelled";
    if (err?.name === "NotAllowedError") return "stale";
    return "failed";
  }
}

function canShareFile(file) {
  return isAppPlatform() && !!navigator.canShare && navigator.canShare({ files: [file] });
}

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Replace the step's contents with `build()`'s, fading the old out and the
 * new in. Focus follows only a reader who was already in the step (the
 * keyboard, in the verse menu); the selection panel never takes focus. A step
 * with no button left (a note) takes focus itself. `after(hadFocus)` runs once
 * the new contents are in.
 */
function swap(step, build, after = () => {}) {
  const hadFocus = step.contains(document.activeElement);
  const next = () => {
    step.replaceChildren(...build());
    step.inert = false;
    // A step held in a menu (the Share flyout) makes its buttons menu items.
    if (step.itemRole) for (const b of step.querySelectorAll("button")) b.setAttribute("role", step.itemRole);
    if (hadFocus) /** @type {HTMLElement | null} */ (step.querySelector("button, [tabindex]"))?.focus();
    if (!reduceMotion()) {
      step.animate(
        [
          { opacity: 0, transform: "translateY(4px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 120, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" } // --dur-quick, --ease
      );
    }
    after(hadFocus);
  };
  if (reduceMotion()) return next();
  step.inert = true; // no second tap on a button that is leaving
  step.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" } /* --dur-quick-out */).finished.then(next, next);
}

// The kit's classes (src/styles/CLAUDE.md, "The kit"): a menu's row in the
// Share… flyout, a tinted chip in a finger's chips.
function kitStepButton(label, { swatch = null, shape = null, level = "row" } = {}) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `${level === "row" ? "kit-row" : `kit-btn kit-btn--${level}`} lit-image__choice`;
  if (swatch) {
    const chip = document.createElement("span");
    chip.className = "lit-image__swatch";
    chip.style.background = swatch.bg;
    chip.style.borderColor = swatch.text;
    chip.setAttribute("aria-hidden", "true");
    btn.appendChild(chip);
  }
  if (shape) {
    const icon = document.createElement("span");
    icon.className = "lit-image__shape lit-image__shape--" + shape;
    icon.setAttribute("aria-hidden", "true");
    btn.appendChild(icon);
  }
  btn.append(label);
  return btn;
}

function group(label, buttons) {
  const g = document.createElement("div");
  g.className = "lit-image__group";
  g.setAttribute("role", "group");
  g.setAttribute("aria-label", label);
  g.append(...buttons);
  return g;
}

let live = null;

/**
 * Say it through a live region that was in the page before the words are, since
 * a status paragraph made and inserted in one moment is often not read, and
 * focus has moved on to the Share row by then (NB6-6). A timeout rather than a
 * frame: a frame never comes in a tab that isn't showing.
 */
function announce(text) {
  if (!live || !live.isConnected) {
    live = document.createElement("div");
    live.className = "sr-only";
    live.setAttribute("role", "status");
    document.body.appendChild(live);
  }
  live.textContent = "";
  setTimeout(() => { if (live) live.textContent = text; }, 50);
}

function note(text) {
  const p = document.createElement("p");
  p.className = "lit-image__note";
  p.tabIndex = -1;
  p.textContent = text;
  announce(text);
  return p;
}

/**
 * The "Share image…" step for a panel (named "Make an image" until E39).
 *
 * @param {object} o
 * @param {() => {text: string, ref: string, url: string, shareText: string}} o.content
 *   What to draw: the passage as it should read on the image (no verse
 *   numbers), its reference and verse link, and the text that goes with it
 *   to the share sheet (the same text Share text… sends).
 * @param {() => void} [o.onStart]  called on the first tap (the selection
 *   panel marks itself busy, so clearing the selection doesn't close it)
 * @param {() => void} o.onDone  called once the image has gone
 * @param {"row" | "tinted"} [o.level]  the kit's level of its buttons: a row
 *   in the Share… flyout, a tinted chip in a finger's chips
 * @param {string | null} [o.icon]  an icon before its first button's words
 *   (icons.mjs), as a phone's verse sheet draws its five (BS-10)
 * @returns {HTMLElement} the step. A caller that hid something for it sets
 *   `step.onFail(hadFocus)`, called when the image can't be made (too long, or
 *   the browser can't draw it), to give that back (Audit 3, NB3-2).
 */
export function imageStep({ content, onStart = () => {}, onDone, level = "row", icon = null }) {
  const stepButton = (label, o = {}) => kitStepButton(label, { ...o, level });
  const step = document.createElement("div");
  step.className = "lit-image";

  let what = null; // content(), taken once
  let fitting = null; // the sizes this text fits
  const made = {}; // size → Blob, for the chosen look
  let making = null;

  // The ellipsis says it opens questions (E111); the final "one more tap"
  // button below is the share itself and has none. The words are the list's
  // (verse-actions.mjs), one name everywhere.
  const START = labelOf("image");
  const start = stepButton(START);
  const startSays = (text) => start.replaceChildren(...(icon ? [iconNode(icon)] : []), text);
  startSays(START);
  let gen = 0; // bumped by reset(), so a slow begin() doesn't land after it
  const begin = async () => {
    const mine = ++gen;
    onStart();
    // Marks a step past its first button, for a panel that shares its row
    // with Share text… (the chip layout gives the row over to the questions).
    step.classList.add("lit-image--open");
    what = content();
    startSays("Preparing…");
    start.setAttribute("aria-busy", "true");
    await loadAssets(faceSample(what));
    if (mine !== gen) return;
    fitting = sizesThatFit(what.text);
    if (!fitting.length) return fail("Too long for an image. Try fewer verses.");
    swap(step, lookStep);
  };
  start.addEventListener("click", begin);
  step.appendChild(start);
  step.begin = begin;
  step.onFail = null;
  // Back to the first button, for a flyout that closed mid-question (E111):
  // opening it again shows "Share image…" again.
  step.reset = () => {
    if (step.firstChild === start && !step.classList.contains("lit-image--open")) return;
    gen++;
    for (const k of Object.keys(made)) delete made[k];
    making = null;
    step.classList.remove("lit-image--open");
    startSays(START);
    start.removeAttribute("aria-busy");
    step.replaceChildren(start);
    step.inert = false;
  };

  // No image: say why, and give back the row the questions took over (the
  // chip layout's Share text…, or the caller's Share row), so Share text… is
  // never lost to a failed image.
  function fail(text) {
    swap(step, () => [note(text)], (hadFocus) => {
      step.classList.remove("lit-image--open");
      step.onFail?.(hadFocus);
    });
  }

  function lookStep() {
    const buttons = Object.entries(LOOKS).map(([key, look]) => {
      const btn = stepButton(look.label, { swatch: look });
      btn.addEventListener("click", () => chooseLook(key));
      return btn;
    });
    return [group("Image color", buttons)];
  }

  function chooseLook(lookKey) {
    // Draw both sizes now, while the reader decides, so the last tap can hand
    // the phone a finished image (see the header).
    making = loadAssets(faceSample(what)).then(async ({ emblem }) => {
      for (const size of fitting) {
        made[size] = await toBlob(
          draw({ ...what, address: imageAddress(what.url) }, lookKey, size, emblem)
        );
      }
    });
    swap(step, sizeStep);
  }

  function sizeStep() {
    const buttons = fitting.map((key) => {
      const btn = stepButton(SIZES[key].label, { shape: key });
      btn.addEventListener("click", () => deliver(key, btn));
      return btn;
    });
    return [group("Image size", buttons)];
  }

  async function deliver(size, btn) {
    const name = imageFileName(what.ref, size);
    if (!made[size]) {
      btn.textContent = "Making image…";
      btn.setAttribute("aria-busy", "true");
      await making;
    }
    const blob = made[size];
    if (!blob) return fail("Couldn’t make the image in this browser.");
    const file = new File([blob], name, { type: "image/png" });
    if (!canShareFile(file)) {
      download(blob, name);
      swap(step, () => [note("Image downloaded ✓")]);
      setTimeout(onDone, 900);
      return;
    }
    const result = await share(file, what.shareText);
    if (result === "shared") return onDone();
    if (result === "cancelled") return;
    if (result === "stale") {
      // The image took long enough that the phone no longer counts this as
      // the reader's tap. One more tap shares it straight away.
      swap(step, () => {
        const again = stepButton("Share image");
        again.addEventListener("click", async () => {
          if ((await share(file, what.shareText)) === "shared") onDone();
        });
        return [again];
      });
      return;
    }
    download(blob, name);
    swap(step, () => [note("Image downloaded ✓")]);
    setTimeout(onDone, 900);
  }

  return step;
}
