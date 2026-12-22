// test/helpers/featherboa-labels.mjs
//
// Reading the words the site draws for Featherboa's label rules
// (SITE-FEATHERBOA.md, "Controls," "Labels"): the reader-facing text in the
// .astro, .js, .mjs, and .ts files under src/, with comments taken out, so a
// rule is held over what a reader sees and never over a comment.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { repo } from "./featherboa-css.mjs";

/** Files outside the rules: the /apps mirror (src/components/CLAUDE.md) and
 *  the content collections, which hold the owner's words. */
export const OUTSIDE = (rel) => rel.startsWith("src/components/apps/") || rel.startsWith("src/content/");

/**
 * Text with its comments blanked, lines kept: block comments (and markup's
 * braced ones), HTML comments in markup (`html`, an .astro file's), whole-line
 * // comments, and a // comment at the end of a line when it stands outside a
 * string. A script's `<!--` is in a string (a sheet file's marker, an export's
 * note), so taking it for a comment there would blank every line to the next
 * `-->`, words a reader sees among them.
 */
export function withoutComments(text, { html = true } = {}) {
  const blocked = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  const blanked = html ? blocked.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " ")) : blocked;
  return blanked
    .split("\n")
    .map((line) => {
      let quote = "";
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (quote) {
          if (ch === "\\") i++;
          else if (ch === quote) quote = "";
          continue;
        }
        if (ch === '"' || ch === "'" || ch === "`") quote = ch;
        else if (ch === "/" && line[i + 1] === "/" && line[i - 1] !== ":") return line.slice(0, i);
      }
      return line;
    })
    .join("\n");
}

/** Every source file the rules read, as { rel, lines } with comments out. */
export function labelSources() {
  const out = [];
  (function walk(dir) {
    for (const e of readdirSync(join(repo, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (OUTSIDE(rel)) continue;
      if (e.isDirectory()) walk(rel);
      else if (/\.(astro|js|mjs|ts)$/.test(e.name)) {
        const html = e.name.endsWith(".astro");
        out.push({ rel, lines: withoutComments(readFileSync(join(repo, rel), "utf8"), { html }).split("\n") });
      }
    }
  })("src");
  return out;
}

/** The label rules, each a pattern over a line and what it breaks; `only`
 *  keeps one to the files it names. */
export const RULES = [
  { id: "my", pattern: /\bMy [A-Za-z]+/g, why: "no “My”: inside Study everything is the reader's (CT-04)" },
  { id: "study-desk", pattern: /\bStudy Desk\b/g, why: "“Study,” never “Study Desk” (CT-09, CT-16)" },
  { id: "views", pattern: /\b(Chapter|Read) View\b/g, why: "Chapter View and Read View become the Read page (A whole book)" },
  { id: "scripture-page", pattern: /\bScripture pages?\b/g, why: "the reading page is “the Read page,” not E130's “Scripture page(s)” (ST-10)" },
  {
    id: "article",
    // A label that is a verb and then an article: "Add a note," "Open the
    // Study Desk," "Add to a collection." Only a short quoted string or a
    // button's own text counts, and one that ends a sentence (a period, a
    // question) is a sentence. Another preposition's object keeps its article
    // until BVJ says. BVJ kept "Show in the text" (2026-12-01, queue Q405):
    // "show in text" could be read as "show as text".
    pattern: /(?:["'`>]|aria-label=["'`])(?:Add(?: to)?|Open|Make|Create|Choose|Copy|Print|Share|Remove|Delete|Edit|Save|Start|Show|Hide|Pick|Write|Go to|Clear|Move|Rename|Turn|Download|Import|Export) (?:a|an|the) [^"'`<\n]{1,32}(?<![.?!])(?=["'`<])/g,
    why: "no articles: “Add note,” not “Add a note” (CT-05)",
  },
  {
    // Q347: a typed plus never stands in for the New icon before a button's word.
    id: "typed-plus",
    pattern: /["'`>]\+ [A-Z][a-z]/g,
    why: "no typed “+ ”: the New icon (iconNode(\"new\")) goes before the word (Q347)",
  },
  {
    // BVJ's Q405 answer (2026-12-01): these four lose the article. A pattern
    // for them alone, since "Show in the text" stays (it could be read as
    // "show as text") and other prepositions' objects keep theirs.
    id: "q405",
    pattern: /Show in the footnotes|Move to the other side|Merge a backup…|Move to the \$\{/g,
    why: "no article: “Show in footnotes,” “Move to other side,” “Move to right pane,” “Merge backup…” (Q405)",
  },
  {
    // A control, a word, or a verse number is pressed (BVJ, 2026-12-21).
    id: "click",
    pattern: /\b[Cc]lick (?:a|an|the|any|another|on|it|or drag)\b/g,
    why: "“press,” never “click” (E331)",
  },
  {
    // Choosing is between options, so a button's name follows “press.” The
    // three kept are options: a printer in the print window, one of two
    // places for the key, and the kinds of mark.
    id: "choose-button",
    only: /^src\/(?:scripts|lib)\//,
    pattern: /\b[Cc]hoose “(?!Save as PDF|This device only|Note,”)[^”]{1,40}”/g,
    why: "a button is pressed; “choose” is between options (E331)",
  },
];

/** Every place a rule finds, as { rel, line, rule, text }. */
export function findLabels(sources = labelSources()) {
  const found = [];
  for (const { rel, lines } of sources) {
    lines.forEach((line, i) => {
      for (const rule of RULES) {
        if (rule.only && !rule.only.test(rel)) continue;
        for (const m of line.matchAll(rule.pattern)) {
          found.push({ rel, line: i + 1, rule: rule.id, text: m[0].replace(/^(?:["'`>]|aria-label=["'`])/, "") });
        }
      }
    });
  }
  return found;
}
