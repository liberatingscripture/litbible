// test/desk-undo-bar-hidden-css.test.js
//
// The notice bar hides by its `hidden` attribute alone (`hideUndo` in
// src/scripts/desk/undo-bar.js), and desk.css turns that into
// `display: none` with `.desk-undo__bar[hidden]`. A later rule for the bar
// that sets `display` and weighs as much wins over it, and the bar stays
// drawn while hidden: that is how a bar of choices (the backup reminder, a
// stop, the account's notices) kept its greyed button up and couldn't be
// closed (the try-out of 2026-12-17). happy-dom draws no cascade, so the
// rule is held here, in the source: every such rule says `:not([hidden])`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const SHEETS = ["desk.css", "desk-search.css", "desk-tab.css", "desk-sync.css"];

/** Splits on `sep` where no parenthesis is open. */
function splitTop(text, sep) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (depth === 0 && sep.test(ch)) {
      out.push(text.slice(from, i));
      from = i + 1;
    }
  }
  out.push(text.slice(from));
  return out.map((s) => s.trim()).filter(Boolean);
}

/** The innermost rules of a stylesheet, in order: { selectors, body }. */
function rules(css) {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
  return [...bare.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selectors: splitTop(m[1], /,/), body: m[2] }));
}

/** The last compound of a selector: the element the rule styles. */
const subject = (selector) => splitTop(selector.replace(/\s*([>+~])\s*/g, " "), /\s/).at(-1) ?? "";

test("no rule for the notice bar draws it while it is hidden", () => {
  const wrong = [];
  for (const sheet of SHEETS) {
    const css = readFileSync(new URL(`../src/styles/${sheet}`, import.meta.url), "utf8");
    let hiddenSeen = sheet !== "desk.css"; // the other sheets come after desk.css on a page
    for (const { selectors, body } of rules(css)) {
      for (const selector of selectors) {
        const el = subject(selector);
        if (!el.startsWith(".desk-undo__bar")) continue;
        if (el === ".desk-undo__bar[hidden]") {
          hiddenSeen = true;
          continue;
        }
        const display = body.match(/(?:^|;)\s*display\s*:\s*([^;]+)/);
        if (!display || /^none\b/.test(display[1].trim()) || !hiddenSeen) continue;
        if (!el.includes(":not([hidden])")) wrong.push(`${sheet}: ${selector}`);
      }
    }
  }
  assert.deepEqual(wrong, [], "a rule that sets the bar's display after `[hidden]`'s needs :not([hidden])");
});

test("the walk finds the bar's rules: the hidden one, and the bar of choices' grid", () => {
  const css = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");
  const all = rules(css).flatMap(({ selectors, body }) => selectors.map((s) => ({ el: subject(s), body })));
  assert.ok(all.some(({ el, body }) => el === ".desk-undo__bar[hidden]" && /display:\s*none/.test(body)));
  assert.ok(all.some(({ el, body }) => el === ".desk-undo__bar:not([hidden]):has(.desk-undo__choices)" && /display:\s*grid/.test(body)));
});
