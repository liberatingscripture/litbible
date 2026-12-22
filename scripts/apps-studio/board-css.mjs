/**
 * Builds board/page.css: the /apps page's own styles, rewritten so the board
 * can draw the page at any width inside one element (`.replica`) without an
 * iframe. `npm run studio:apps -- board-css` writes it; a test fails when the
 * committed file falls behind the components.
 *
 * The rewrite, rule by rule:
 *   - apps.css first, then each component's <style>, as the site bundles them;
 *   - `:global(x)` unwrapped to `x`;
 *   - every component selector prefixed with `.replica `, which stands in for
 *     Astro's scoping attribute: it lifts each rule by one class, so a
 *     component's rule still beats apps.css's element rules (`.apps h1`) the
 *     way the attribute makes it beat them on the site;
 *   - width media queries made container queries on `.replica`, and `vw`
 *     made `cqw`, so Phone, Tablet and Desktop lay out as the real widths do;
 *   - the OS dark-mode queries dropped and `:root[data-theme="dark"]` made
 *     `.replica[data-theme="dark"]`, so the board's Light/Dark switch decides.
 * Pure: the shell passes the files in.
 */

export const SOURCES = [
  "src/styles/pages/apps.css",
  "src/components/apps/Hero.astro",
  "src/components/apps/AboutTranslation.astro",
  "src/components/apps/ExamplesSlider.astro",
  "src/components/apps/ReaderCallouts.astro",
  "src/components/apps/ChurchYearCarousel.astro",
  "src/components/apps/BigScreens.astro",
  "src/components/apps/HumaneByDesign.astro",
  "src/components/apps/JoinBeta.astro",
  "src/components/apps/AppIcons.astro",
  "src/components/apps/PlatformIcon.astro",
];

/**
 * What a site gives the page (apps.css's head lists it): a value for every
 * `--apps-*` hook and the spacing steps, and the looks of what the mirror
 * leaves to the site: links, the store buttons, and the carousel's seasons,
 * by the names the mirror writes when no site passes its own (render.ts,
 * `DEFAULT_CLASSES`), which is how page.js writes them. The numbers are
 * litbible.net's (src/styles/pages/apps-site.css over tokens.css), so the
 * board lays the page out as it ships there, in the system's faces, since
 * the board can't load the site's; `test/featherboa-apps.test.js` holds
 * the hooks here to the ones the mirror reads.
 */
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const BASE = `.replica {
  container: replica / inline-size;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;
  --space-9: 96px;
  --apps-type-hero: 400 clamp(3rem, 2.69rem + 1.31cqw, 3.875rem)/1 ${SERIF};
  --apps-type-section: 500 1.75rem/1.15 ${SERIF};
  --apps-type-closing: 500 1.75rem/1.15 ${SERIF};
  --apps-type-card: 500 1.75rem/1.15 ${SERIF};
  --apps-type-lede: 400 1.13rem/1.5 ${SANS};
  --apps-type-body: 400 1.13rem/1.5 ${SANS};
  --apps-type-scripture: 400 1.33rem/1.52 ${SANS};
  --apps-type-small: 600 0.78125rem/1.4 ${SANS};
  --apps-type-note: 400 1rem/1.4 ${SANS};
  --apps-track-hero: normal;
  --apps-track-section: normal;
  --apps-track-card: normal;
  --apps-track-small: normal;
  --apps-axes-hero: normal;
  --apps-axes-display: normal;
  --apps-case-small: none;
  --apps-ch: 0.497em;
  --apps-text: #1D231C;
  --apps-text-2: rgba(29, 35, 28, 0.78);
  --apps-text-3: rgba(29, 35, 28, 0.66);
  --apps-accent: rgba(29, 35, 28, 0.78);
  --apps-page: #FAFAF8;
  --apps-tint: rgba(29, 35, 28, 0.04);
  --apps-hairline: rgba(29, 35, 28, 0.14);
  --apps-card-lit: #FAFAF8;
  --apps-card-trad: rgba(29, 35, 28, 0.04);
  --apps-mark: #209D50;
  --apps-radius-card: 10px;
  --apps-device-filter: none;
  --apps-dur-fade: 180ms;
  --apps-dur-tint: 260ms;
  --apps-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --apps-gutter: clamp(24px, 4cqw, 2.5rem);
  --board-press: #0F6B33;
  --board-on-press: #FFFFFF;
  background: var(--apps-page);
  color: var(--apps-text);
  font: var(--apps-type-body);
  -webkit-font-smoothing: antialiased;
}
.replica[data-theme="dark"] {
  --apps-text: #ECEEE8;
  --apps-text-2: rgba(236, 238, 232, 0.74);
  --apps-text-3: rgba(236, 238, 232, 0.578);
  --apps-accent: rgba(236, 238, 232, 0.74);
  --apps-page: #111411;
  --apps-tint: rgba(236, 238, 232, 0.04);
  --apps-hairline: rgba(236, 238, 232, 0.16);
  --apps-card-lit: #111411;
  --apps-card-trad: rgba(236, 238, 232, 0.04);
  --apps-mark: #2DB463;
  --board-press: #4DD383;
  --board-on-press: #111411;
  color-scheme: dark;
}
.replica *,
.replica *::before,
.replica *::after {
  box-sizing: border-box;
}
/* The comparison's reference stays a size under its section's title,
   where the callouts' and the carousel's titles are at Heading (E262). */
.replica .examples {
  --apps-type-card: 500 1.3125rem/1.2 ${SERIF};
}
/* global.css's .container, whose bottom padding apps.css's own .container
   leaves in place: every section on the page carries it. */
.replica .container {
  padding-bottom: 64px;
}
.replica a {
  color: var(--board-press);
  text-decoration: none;
}
.replica a:hover {
  text-decoration: underline;
}
/* Stand-ins for the site's controls: litbible.net's kit, roughly. */
.replica .btn,
.replica .church-year__chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 6px;
  font: 600 0.90625rem/1.4 ${SANS};
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
}
/* The store buttons are the kit's large size (E261). */
.replica .btn {
  min-height: 48px;
  padding: 0 24px;
  font-size: 1.13rem;
}
.replica .btn:hover {
  text-decoration: none;
}
.replica .btn-primary {
  background: var(--board-press);
  color: var(--board-on-press);
}
.replica .btn-secondary {
  background: color-mix(in srgb, var(--board-press) 10%, transparent);
  color: var(--board-press);
}
.replica .church-year__chip {
  background: transparent;
  color: #FFFFFF;
}
.replica .church-year__chip[aria-selected="true"] {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  box-shadow: inset 0 -2px 0 #FFFFFF;
  font-weight: 700;
}
`;

/** Remove `:global( … )` wrappers, keeping what they wrap (parentheses may nest). */
export function unwrapGlobal(css) {
  let out = "";
  let i = 0;
  for (;;) {
    const at = css.indexOf(":global(", i);
    if (at < 0) return out + css.slice(i);
    out += css.slice(i, at);
    let depth = 1;
    let j = at + ":global(".length;
    const start = j;
    while (j < css.length && depth) {
      if (css[j] === "(") depth++;
      else if (css[j] === ")") depth--;
      j++;
    }
    out += css.slice(start, j - 1);
    i = j;
  }
}

/** Split a block's text into top-level `prelude { body }` pairs. */
function blocks(css) {
  const out = [];
  let i = 0;
  for (;;) {
    const open = css.indexOf("{", i);
    if (open < 0) return out;
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}") depth--;
      j++;
    }
    out.push({ prelude: css.slice(i, open).trim(), body: css.slice(open + 1, j - 1) });
    i = j;
  }
}

function splitSelectors(prelude) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of prelude) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; }
    else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const DARK = ':root[data-theme="dark"]';

function rewrite(css, { prefix }, indent = "") {
  let out = "";
  for (const { prelude, body } of blocks(css)) {
    if (prelude.startsWith("@media")) {
      if (/prefers-color-scheme/.test(prelude)) continue;
      const cond = prelude.slice("@media".length).trim();
      const head = /^\((min|max)-width:\s*[^)]+\)$/.test(cond) ? `@container replica ${cond}` : prelude;
      out += `${indent}${head} {\n${rewrite(body, { prefix }, `${indent}  `)}${indent}}\n`;
      continue;
    }
    if (prelude.startsWith("@")) {
      out += `${indent}${prelude} {${body}}\n`;
      continue;
    }
    const selectors = splitSelectors(prelude).map((s) => {
      if (s.startsWith(DARK)) return `.replica[data-theme="dark"]${s.slice(DARK.length)}`;
      return prefix ? `.replica ${s}` : s;
    });
    const decls = body
      .split(";")
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => `${indent}  ${d.replace(/\s+/g, " ").replace(/(\d)vw\b/g, "$1cqw")};`)
      .join("\n");
    out += `${indent}${selectors.join(",\n" + indent)} {\n${decls}\n${indent}}\n`;
  }
  return out;
}

/** The component's own <style> block, or "" if it has none. */
export function styleOf(astro) {
  const m = /<style>([\s\S]*?)<\/style>/.exec(astro);
  return m ? m[1] : "";
}

/**
 * @param {Record<string, string>} files SOURCES path → contents
 * @returns {string} board/page.css
 */
export function buildBoardCss(files) {
  const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
  let out = `/* Generated by \`npm run studio:apps -- board-css\` from the /apps page's own
   styles (scripts/apps-studio/board-css.mjs says how). Don't edit by hand. */\n\n`;
  out += BASE;
  for (const path of SOURCES) {
    const text = files[path];
    if (text === undefined) throw new Error(`board-css: missing ${path}`);
    const component = path.endsWith(".astro");
    const css = component ? styleOf(text) : text;
    if (!css.trim()) continue;
    out += `\n/* ${path} */\n`;
    out += rewrite(strip(unwrapGlobal(css)), { prefix: component });
  }
  return out;
}
