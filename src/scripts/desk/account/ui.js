// src/scripts/desk/account/ui.js
//
// What the account page's screens are built from (the plan's step 4h): an
// element maker, one screen at a time in the page's sheet, a button that is
// busy while its step runs, and the two places a result is said. No words
// of its own (src/lib/desk-account-words.mjs has them) and no imports but
// those words, so the account's basics on a phone load it without the desk.

import { WORDS, failureWords } from "../../../lib/desk-account-words.mjs";

/**
 * An element. `props` are attributes, with four that aren't: `class`,
 * `text` (set as text, never as markup), `on<event>` listeners, and a value
 * of `true` for an empty attribute. A null, undefined, or false value sets
 * nothing. `kids` are nodes, strings, or arrays of them.
 */
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value == null || value === false) continue;
    if (name === "class") e.className = value;
    else if (name === "text") e.textContent = value;
    else if (name.startsWith("on")) e.addEventListener(name.slice(2), value);
    else e.setAttribute(name, value === true ? "" : String(value));
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) e.append(kid);
  return e;
}

/**
 * The page's one screen. `root` is the element a screen is drawn into.
 * Returns:
 *   show(nodes, { focus })  replaces the screen, and moves focus to its
 *                            heading (or to `focus`), so a screen reader and a
 *                            keyboard both start where the screen does
 *   fail(error)             says what went wrong, in the screen's alert line
 *   say(text)               a result, said politely and shown
 *   warn(text)              a step that couldn't go on, in the alert line
 *   clear()                 empties both lines
 *   run(button, step)       runs `step`, with the button busy and its failure said
 *   live()                  a token that is true only while this screen is up:
 *                            a step that waited checks it before drawing
 */
export function screens(root, { log = (...args) => console.error("LIT Bible account:", ...args) } = {}) {
  let turn = 0;
  let shown = 0; // the loading line is the first, the page's first screen the second
  const alert = h("p", { class: "account__alert", role: "alert", hidden: true });
  const status = h("p", { class: "account__status", role: "status", hidden: true });
  const body = h("div", { class: "account__screen" });
  root.replaceChildren(status, alert, body);
  root.removeAttribute("aria-busy");

  const set = (line, text) => {
    line.textContent = text ?? "";
    line.hidden = !text;
  };

  const api = {
    show(nodes, { focus } = {}) {
      turn++;
      set(alert, "");
      body.replaceChildren(...[nodes].flat(Infinity).filter((node) => node != null && node !== false));
      // The page's first screen leaves focus where the reader's browser put it: taking it on load would
      // scroll /delete-account/ down to its box. Every screen after that starts at its heading.
      shown += 1;
      const target = focus ?? (shown > 2 ? body.querySelector(".account__title") : null);
      if (target) {
        if (!target.hasAttribute("tabindex") && !/^(BUTTON|INPUT|A|TEXTAREA|SELECT)$/.test(target.tagName)) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: false });
      }
    },
    fail(error) {
      log(error);
      set(status, "");
      set(alert, failureWords(error));
    },
    say(text) {
      set(alert, "");
      set(status, text);
    },
    /** A step that couldn't go on for a reason the page words itself: said as a failure is, and logged nowhere. */
    warn(text) {
      set(status, "");
      set(alert, text);
    },
    clear() {
      set(alert, "");
      set(status, "");
    },
    live() {
      const mine = turn;
      return () => mine === turn;
    },
    /** Busy, not disabled: the button keeps focus while its step runs, and a second press does nothing. */
    async run(button, step) {
      if (button?.getAttribute("aria-disabled") === "true") return;
      button?.setAttribute("aria-disabled", "true");
      api.clear();
      try {
        await step();
      } catch (error) {
        api.fail(error);
      } finally {
        button?.removeAttribute("aria-disabled");
      }
    },
    body,
  };
  return api;
}

/**
 * The kit's look for each kind of button: filled, tinted, plain, and the red words that delete, which here are
 * always a level up (red words on a light red tint): every delete on these pages is a question's yes or as likely
 * as the screen's other answers (BVJ, 2026-12-19: "delete would be secondary"; E327).
 */
const KIT_KIND = { primary: "filled", tinted: "tinted", danger: "danger-tinted", quiet: "plain", plain: "plain" };

/**
 * A button that runs a step through `ui.run`. `kind` is "primary", "tinted", "quiet", "danger", or
 * "plain" (words alone, the quietest, on `main`; the kit draws it as it draws "quiet").
 */
export function button(ui, label, step, { kind = "quiet", ...props } = {}) {
  const b = h("button", { type: "button", class: `account__button account__button--${kind} kit-btn kit-btn--${KIT_KIND[kind] ?? "plain"}`, text: label, ...props });
  b.addEventListener("click", () => ui.run(b, () => step(b)));
  return b;
}

/** Google's G and its words "Sign in with Google," cut from Google's own light button drawing (IMAGE-CREDITS.md). */
export const GOOGLE_PICTURE = "/images/google-sign-in.svg";

/** Apple's logo, from Apple's large, left-aligned black logo file (44 tall), its white ground left out (IMAGE-CREDITS.md). */
const APPLE_LOGO =
  "M19.8196726,13.1384615 C20.902953,13.1384615 22.2608678,12.406103 23.0695137,11.4296249 C23.8018722,10.5446917 24.3358837,9.30883662 24.3358837,8.07298156 C24.3358837,7.9051494 24.3206262,7.73731723 24.2901113,7.6 C23.0847711,7.64577241 21.6353115,8.4086459 20.7656357,9.43089638 C20.0790496,10.2090273 19.4534933,11.4296249 19.4534933,12.6807374 C19.4534933,12.8638271 19.4840083,13.0469167 19.4992657,13.1079466 C19.5755531,13.1232041 19.6976128,13.1384615 19.8196726,13.1384615 Z M16.0053051,31.6 C17.4852797,31.6 18.1413509,30.6082645 19.9875048,30.6082645 C21.8641736,30.6082645 22.2761252,31.5694851 23.923932,31.5694851 C25.5412238,31.5694851 26.6245041,30.074253 27.6467546,28.6095359 C28.7910648,26.9312142 29.2640464,25.2834075 29.2945613,25.2071202 C29.1877591,25.1766052 26.0904927,23.9102352 26.0904927,20.3552448 C26.0904927,17.2732359 28.5316879,15.8848061 28.6690051,15.7780038 C27.0517133,13.4588684 24.5952606,13.3978385 23.923932,13.3978385 C22.1082931,13.3978385 20.6283185,14.4963764 19.6976128,14.4963764 C18.6906198,14.4963764 17.36322,13.4588684 15.7917006,13.4588684 C12.8012365,13.4588684 9.765,15.9305785 9.765,20.5993643 C9.765,23.4982835 10.8940528,26.565035 12.2824825,28.548506 C13.4725652,30.2268277 14.5100731,31.6 16.0053051,31.6 Z";

/**
 * The room around each mark, in Apple's file's units (44 to the button's height, 2.6667em) and
 * Google's (14 to the em). Before each glyph, the room Apple's file has (9.77), so Google's
 * picture starts 8.29 of its units left of its G (12); between each glyph's edge and its words,
 * Google's (the G's 31.57 to the words' 42.41, 0.7741em), so Apple's file, 39 wide with its glyph
 * ending at 29.29, is drawn 42.062 wide. kit.css sizes both from these. With a face chosen in the
 * Display tray, Google's picture is cut to its G and that gap (3.710 to 42.41, 2.7643em), and the
 * words beside it are drawn in the reader's face, as Apple's are.
 */
export const PROVIDER_MARKS = Object.freeze({ appleViewBox: "0 0 42.062 44", googleViewBox: "3.710 10 163.080 20" });

function appleMark() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  for (const [name, value] of [["class", "kit-provider__apple"], ["viewBox", PROVIDER_MARKS.appleViewBox], ["aria-hidden", "true"], ["focusable", "false"]]) svg.setAttribute(name, value);
  const path = document.createElementNS(ns, "path");
  path.setAttribute("fill", "currentColor");
  path.setAttribute("d", APPLE_LOGO);
  svg.append(path);
  return svg;
}

/**
 * Sign in with Apple or with Google (`provider`), in the company's own mark and colors (kit.css,
 * "Sign in with Apple and with Google"; BVJ, 2026-12-18, Option 1): a button that runs a step
 * through `ui.run`, as `button` does. Its words are the page's, in a span: drawn beside Apple's
 * logo, and beside Google's picture heard only, the picture drawing them in Google's lettering,
 * until the reader chooses a face in the Display tray (BVJ, 2026-12-18: Google's words follow it,
 * since Google's guidelines name its font but forbid no other); then they are drawn too.
 */
export function providerButton(ui, provider, label, step) {
  const google = provider === "google";
  const mark = google ? h("img", { class: "kit-provider__google", src: GOOGLE_PICTURE, alt: "", width: 163, height: 20 }) : appleMark();
  const words = h("span", { class: google ? "kit-provider__words kit-provider__heard" : "kit-provider__words", text: label });
  const b = h("button", { type: "button", class: `account__button account__provider kit-btn kit-btn--provider kit-provider--${provider}`, "data-provider": provider }, mark, words);
  b.addEventListener("click", () => ui.run(b, () => step(b)));
  return b;
}

/** A text field with its label above it. Returns { row, input }. */
export function field(label, { id, hint, ...props } = {}) {
  const input = h("input", { type: "text", id, class: "account__input kit-field", autocomplete: "off", autocapitalize: "off", spellcheck: "false", ...props });
  const row = h("div", { class: "account__field" }, h("label", { for: id, class: "account__label", text: label }), input, hint ? h("p", { class: "account__hint", text: hint }) : null);
  return { row, input };
}

let asked = 0;

/**
 * A step the reader is asked to confirm, in place: the question, a button
 * that does it, and Cancel. The group is named by its question and the yes
 * button described by it, so a screen reader says what the button does
 * with it; Escape anywhere in the box is Cancel. Neither cancels while the
 * yes step runs, since that step can't be called back. Show it with
 * `focusConfirm`, never by focusing its first button (Audit 9, AC9-1).
 */
export function confirmBox(ui, { ask, yes, kind = "primary", onYes, onCancel, more = null, also = [], cancel: level = "tinted" }) {
  const id = `account-confirm-${++asked}`;
  // `more` is what the question needs beside its words (a choice to make, an offer), between it and the buttons.
  const box = h("div", { class: "account__confirm", role: "group", "aria-labelledby": id }, h("p", { id, class: "account__confirm-ask", tabindex: "-1", text: ask }), more);
  const doIt = button(ui, yes, onYes, { kind, "aria-describedby": id });
  // Cancel is tinted, as likely as the question's yes, unless its caller says backing out is less likely than the
  // other ways it offers: then "plain". Never counted from `also` (BVJ, 2026-12-19: “There might be multiple other
  // actions that are equally likely or relevant and they would all be secondary buttons if they are weighted equally”).
  const cancel = h("button", { type: "button", class: `account__button account__button--quiet kit-btn kit-btn--${level === "plain" ? "plain" : "tinted"}`, text: WORDS.cancel });
  const dismiss = () => {
    if (doIt.getAttribute("aria-disabled") === "true") return;
    box.remove();
    onCancel?.();
  };
  cancel.addEventListener("click", dismiss);
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    e.preventDefault();
    dismiss();
  });
  // `also` is any other choice the question offers (a quieter way to do it, a link), between the two.
  box.append(h("div", { class: "account__actions" }, doIt, ...also, cancel));
  return box;
}

/**
 * Focus for a confirm box just shown in `within`: its question, so the
 * reader hears what is asked before reaching the button that does it, and a
 * keyboard's next Tab is that button.
 */
export function focusConfirm(within) {
  within.querySelector(".account__confirm-ask")?.focus();
}

/**
 * A confirm box shown in `holder` in place of the button that asked for it
 * (BVJ, 2026-12-19: “The notice should replace the sign out button, not just
 * be added under it”; a button left above its question looked like the way
 * to confirm, and did nothing). `hide` (the opener, or the row it stands in)
 * is hidden while the question shows and comes back with Cancel, focus on
 * `opener`. Asked again while a question shows, it does nothing. `before`
 * is what in `holder` the question stands above (links under the button).
 */
export function askInPlace(ui, holder, { opener, hide = opener, before = null, onCancel, ...options }) {
  if (holder.querySelector(".account__confirm")) return null;
  const box = confirmBox(ui, {
    ...options,
    onCancel: () => {
      hide.hidden = false;
      opener.focus();
      onCancel?.();
    },
  });
  hide.hidden = true;
  holder.insertBefore(box, before);
  focusConfirm(holder);
  return box;
}

/** A section of the account's home: a heading, then its parts. */
export const section = (title, ...kids) => h("section", { class: "account__section" }, h("h2", { class: "account__heading", text: title }), ...kids);
