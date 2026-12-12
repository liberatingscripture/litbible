// test/desk-audit8-j-viewer-floor.test.js
//
// Audit 8 LG8-9, decision 10 (BVJ, 2026-11-10): a shared sheet's phone viewer
// has a floor of Safari 16.4. The gate asks before it imports the viewer, and
// below the floor says the browser is too old, not that the connection failed.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { viewerSupported } from "../src/lib/sheet-viewer-floor.mjs";
import { xmlEscape } from "../src/lib/desk-sheet-doc.mjs";

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("LG8-9: the viewer runs where DecompressionStream and lookbehind exist, and not without the stream", () => {
  assert.equal(viewerSupported(), true, "this Node has both");
  assert.equal(viewerSupported({}), false);
  assert.equal(viewerSupported({ DecompressionStream: function () {} }), true);
});

test("LG8-9: the gate asks before importing, and says the browser is too old", () => {
  const src = read("src/scripts/sheet-share-gate.js");
  assert.ok(src.indexOf("viewerSupported()") < src.indexOf('import("./desk/sheets/sheet-page.js")'));
  assert.match(src, /This browser is too old to open a shared sheet\. Update it, or copy the link and open it on a computer\./);
});

test("LG8-9: xmlEscape keeps a surrogate pair and drops a lone half, with no lookbehind", () => {
  assert.equal(xmlEscape("a😀b"), "a😀b");
  assert.equal(xmlEscape("a\uD83Db\uDE00c\uDE00\uD83D"), "abc");
  assert.equal(xmlEscape("\uD83D😀"), "😀");
  assert.doesNotMatch(read("src/lib/desk-sheet-doc.mjs"), /\(\?<[=!]/);
});

/* ── SH-47: the floor holds as Featherboa redraws the viewer ──────────── */

// Featherboa's Phase 11f. The viewer draws with the site's stylesheets
// (Layout's), the /sheets page's own, and desk-sheet-view.css, and runs the
// gate and sheet-page.js's static imports. None of it may use what Safari
// 16.4 would drop: a rule (an unknown selector or at-rule, or nesting) or a
// property (an unknown function or unit), or call what it lacks. Syntax is
// the build's: Vite builds for Safari 16.4 ("baseline-widely-available"),
// save a regular expression's v flag, which no build can lower. What only
// fails to animate there (`@starting-style`, `allow-discrete`), to balance
// (`text-wrap`), to bring the header back on a scroll up (header.css's
// `scripting` query, which leaves the header a page without scripts has),
// or to show a closed `<details>` on paper (print.css's `::details-content`,
// in a rule of its own, which a sheet never holds) is allowed: the sheet
// reads the same without it. Each list names the Safari that first has it.

const NEWER_CSS = [
  [/light-dark\(/, "light-dark() (Safari 17.5)"],
  [/@scope\b/, "@scope (17.4)"],
  [/:user-(?:in)?valid\b/, ":user-valid and :user-invalid (16.5)"],
  [/:popover-open\b|(?<![\w-]):open\b|:state\(/, ":popover-open, :open, and :state() (17 and later)"],
  [/@container\s+(?:style|scroll-state)\(/, "style and scroll-state queries (18)"],
  [/\banchor(?:-size)?\(|\banchor-name\b|\bposition-(?:anchor|area)\b|@position-try/, "anchor positioning (26)"],
  [/\d(?:r?cap|rex|rch|ric)\b/, "the cap, rex, rch, and ric units (17.2)"],
  [/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*from\b/, "relative colors (18)"],
  [/\bfield-sizing\b|\binterpolate-size\b|calc-size\(|\btext-box(?:-trim|-edge)?\b|contrast-color\(|sibling-(?:index|count)\(|(?<![\w-])if\(/, "a newer property or function (18.2 and later)"],
  [/(?:^|[\s,{;(])&(?=[\s.:#[>+~]|$)/m, "nesting (16.5)"],
];

// What a line of the viewer's code may not call: none is in Safari 16.4.
const NEWER_JS = [
  [/\(\?[imsx-]+:/, "a regular expression's modifiers (26)"],
  [/\bObject\.groupBy\(|\bMap\.groupBy\(|\bPromise\.withResolvers\(|\bAbortSignal\.any\(/, "a newer static method (17.4)"],
  [/\bPromise\.try\(|\bRegExp\.escape\(|\bURL\.parse\(|\bIterator\.from\(/, "a newer static method (18 and later)"],
  [/\bURL\.canParse\(/, "URL.canParse (17)"],
  [/\.(?:union|intersection|difference|symmetricDifference|isSubsetOf|isSupersetOf|isDisjointFrom)\(/, "a Set method (17)"],
  [/\.checkVisibility\(/, "checkVisibility (17.4)"],
  [/\.(?:showPopover|hidePopover|togglePopover)\(/, "the Popover API (17)"],
  [/\brequestIdleCallback\(|\bstartViewTransition\(|\bscheduler\.\w|\.moveBefore\(/, "a call Safari 16.4 lacks"],
];

const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const noStrings = (css) => css.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');

/** The stylesheets a phone's shared sheet draws with: Layout's, the /sheets page's own, what they import here, and desk-sheet-view.css. */
function viewerSheets() {
  const own = (file) => [...read(file).matchAll(/^import "\.\.\/styles\/([^"]+\.css)";/gm)].map((m) => `src/styles/${m[1]}`);
  const files = [...own("src/layouts/Layout.astro"), ...own("src/pages/sheets.astro"), "src/styles/desk-sheet-view.css"];
  for (const f of [...files]) {
    for (const m of read(f).matchAll(/^@import "\.\/([^"]+\.css)";/gm)) files.push(`src/styles/${m[1]}`);
  }
  return [...new Set(files)];
}

test("SH-47: the stylesheets the viewer draws with use nothing Safari 16.4 would drop", () => {
  const files = viewerSheets();
  for (const f of ["src/styles/kit.css", "src/styles/tokens.css", "src/styles/pages/sheets-page.css", "src/styles/sheet-copy.css", "src/styles/desk-sheet-view.css", "src/styles/faces.css"]) {
    assert.ok(files.includes(f), `${f} is among them`);
  }
  for (const f of files) {
    const css = noStrings(noComments(read(f)));
    for (const [re, what] of NEWER_CSS) {
      const m = css.match(re);
      assert.ok(!m, `${f} uses ${what}: “${m?.[0].trim()}”, which Safari 16.4 drops; give it a fallback there`);
    }
  }
});

test("SH-47: the viewer's code uses nothing Safari 16.4 can't parse or doesn't have", () => {
  const STATIC_IMPORT = /^\s*(?:import|export)\s[^;]*?\sfrom\s+["'](\.[^"']+)["']|^\s*import\s+["'](\.[^"']+)["']/gm;
  const seen = new Set();
  const walk = (file) => {
    const url = new URL(file, import.meta.url);
    if (seen.has(url.href) || !/\.m?js$/.test(url.pathname)) return;
    seen.add(url.href);
    for (const m of fs.readFileSync(url, "utf8").matchAll(STATIC_IMPORT)) {
      const to = new URL((m[1] ?? m[2]).replace(/\?.*$/, ""), url);
      if (fs.existsSync(to)) walk(to.href);
    }
  };
  walk("../src/scripts/sheet-share-gate.js");
  walk("../src/scripts/desk/sheets/sheet-page.js");
  assert.ok(seen.size > 30, `the viewer's modules were found (${seen.size})`);
  // Comments, strings, and regular expressions, read left to right so each
  // starts where the one before it ends: a slash in a string ("http://…") is
  // the string's, and a quote in a class (/["']/) the expression's.
  const TOKEN = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\/(?![*/])((?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+)\/([dgimsuyv]*)(?![\w$])/g;
  let regexps = 0;
  for (const href of seen) {
    const where = href.slice(href.indexOf("/src/") + 1);
    const src = fs.readFileSync(new URL(href), "utf8");
    // The comments blanked, so a word in one is no call; lines kept.
    const code = src.replace(TOKEN, (tok, body, flags) => {
      if (body !== undefined) {
        regexps += 1;
        assert.ok(!flags.includes("v"), `${where} has /${body}/${flags}: Safari 16.4 has no v flag`);
      }
      return /^\/[/*]/.test(tok) ? tok.replace(/[^\n]/g, " ") : tok;
    });
    assert.doesNotMatch(code, /new RegExp\([^;]*?,\s*["'`][dgimsuy]*v[dgimsuy]*["'`]\s*\)/, `${where} makes a RegExp with the v flag`);
    code.split("\n").forEach((line, i) => {
      // A use guarded by a typeof test on its line is no call.
      if (/\btypeof\b/.test(line)) return;
      for (const [re, what] of NEWER_JS) {
        assert.doesNotMatch(line, re, `${where}:${i + 1} uses ${what}, which Safari 16.4 lacks`);
      }
    });
  }
  assert.ok(regexps > 20, `the regular expressions were read (${regexps})`);
});
