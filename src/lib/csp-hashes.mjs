// Allows each page's inline scripts by their hashes, so the enforced content
// security policy needs no 'unsafe-inline' for scripts (Study Desk step 4i;
// BVJ, 2026-11-26, Audit 9's SEC9-4: an injected inline script must not run,
// since a linked browser keeps a session and device keys for this origin).
//
// Why a policy in each page and not in the header: every page of this origin
// can reach those keys, so every page needs the rule, and the site's pages
// carry about 31 different inline scripts between them (theme and font before
// paint, the header, the forms, Astro's small bundled scripts). Cloudflare
// drops a `_headers` line over 2,000 characters, which holds about 18 hashes
// beside the rest of the policy, and the list differs on Featherboa's branch.
// So when the build ends, each built page gets its own policy as the first
// thing in its <head> (after the charset): a <meta http-equiv> naming only
// `script-src`, with that page's hashes. BVJ chose this way, 2026-12-17.
//
// How the two policies meet: a browser enforces the header's policy and the
// page's together, and a script runs only when both allow it. The header's
// `script-src` keeps 'unsafe-inline' so it doesn't block what the page's own
// policy allows; the page's policy is the same list without 'unsafe-inline'
// and with the page's hashes, so together an inline script runs only by its
// hash. So a page without its policy would allow every inline script, and
// scripts/check-links.mjs fails a built site where any page lacks it, or
// where it isn't ahead of every script, or misses a hash.
//
// What the page's policy can't do: a browser sends no report for a policy
// written into the page (report-uri and report-to are ignored there), so a
// blocked inline script never shows in the counts the header's policy sends.
// The hashes are made from the built bytes on every build, so none of the
// site's own can go stale; what would be blocked unseen is an inline script
// something else adds at run time.
//
// One rule for every user: astro.config.mjs (cspHashes(), the integration),
// scripts/check-links.mjs (checkPage, after the build), and
// test/csp-hashes.test.js. public/CLAUDE.md, "Security headers / CSP," has
// the rules in words.

import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The `type` values that make a <script> run as script (the HTML standard's
// JavaScript MIME type essences, plus module, importmap and speculationrules,
// which a policy also governs). Any other type is a data block: it never runs,
// so no policy applies to it (the JSON-LD, the glossary's term map).
const JS_TYPES = new Set([
  "",
  "module",
  "importmap",
  "speculationrules",
  "application/ecmascript",
  "application/javascript",
  "application/x-ecmascript",
  "application/x-javascript",
  "text/ecmascript",
  "text/javascript",
  "text/javascript1.0",
  "text/javascript1.1",
  "text/javascript1.2",
  "text/javascript1.3",
  "text/javascript1.4",
  "text/javascript1.5",
  "text/jscript",
  "text/livescript",
  "text/x-ecmascript",
  "text/x-javascript",
]);

// A start tag whose quoted attribute values may hold ">".
const SCRIPT = /<script\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/script[\s/>]/gi;
const META_POLICY = /<meta\s[^>]*http-equiv\s*=\s*["']?content-security-policy["']?[^>]*>/gi;

/** The value of one attribute in a start tag's attribute text, or null when it is absent. */
function attribute(attrs, name) {
  const found = new RegExp(`(?:^|\\s)${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+)))?(?=\\s|$|/)`, "i").exec(attrs);
  if (!found) return null;
  return found[1] ?? found[2] ?? found[3] ?? "";
}

/** Whether a <script> with these attributes runs as script and has its text inline. */
function runsInline(attrs) {
  if (attribute(attrs, "src") !== null) return false;
  const type = attribute(attrs, "type");
  return JS_TYPES.has((type ?? "").trim().toLowerCase());
}

/**
 * The page's inline scripts that run, each with where it starts in the page.
 * Refuses a script whose end a browser might find elsewhere (an HTML comment
 * opener with a nested <script inside it), rather than hash the wrong text.
 */
export function inlineScripts(html) {
  const found = [];
  for (const match of html.matchAll(SCRIPT)) {
    const [, attrs, text] = match;
    if (!runsInline(attrs)) continue;
    if (/<!--/.test(text) && /<script/i.test(text)) {
      throw new Error(`an inline script holds "<!--" and "<script", so where it ends can't be told for certain: ${text.slice(0, 80)}`);
    }
    found.push({ index: match.index, text });
  }
  return found;
}

/**
 * A script's hash as a policy names it ('sha256-…'). A browser hashes the
 * element's text after the parser has turned each CR LF, and each lone CR,
 * into LF, so this does the same first.
 */
export function scriptHash(text) {
  const normalized = text.replace(/\r\n?/g, "\n");
  return `'sha256-${createHash("sha256").update(normalized, "utf8").digest("base64")}'`;
}

/** Each distinct hash of a page's inline scripts, in the order they first appear. */
export function pageHashes(html) {
  return [...new Set(inlineScripts(html).map((script) => scriptHash(script.text)))];
}

/**
 * The sources of `script-src` in the enforced policy of `_headers`' first
 * rule (`/*`), without 'unsafe-inline'. Throws unless that rule enforces a
 * policy whose `script-src` keeps 'unsafe-inline' and names no hash or nonce:
 * the header leaves inline scripts to each page's policy, and a hash there
 * would mean the two ways had been mixed.
 */
export function pageScriptSources(headers) {
  const block = headers.replace(/\r\n/g, "\n").split(/\n\s*\n/)[0];
  if (!/^\/\*\s*$/m.test(block.split("\n")[0])) throw new Error("_headers must start with the /* rule");
  const lines = block.split("\n").filter((line) => /^\s+Content-Security-Policy:\s/.test(line));
  if (lines.length !== 1) throw new Error(`the /* rule must set Content-Security-Policy once (found ${lines.length})`);
  const directive = lines[0]
    .replace(/^\s+Content-Security-Policy:\s*/, "")
    .split(";")
    .map((part) => part.trim().split(/\s+/))
    .find(([name]) => name === "script-src");
  if (!directive) throw new Error("the enforced policy must have a script-src");
  const sources = directive.slice(1);
  if (!sources.includes("'unsafe-inline'")) {
    throw new Error("the header's script-src must keep 'unsafe-inline': each page's own policy takes it away (src/lib/csp-hashes.mjs)");
  }
  if (sources.some((source) => /^'(sha\d+|nonce)-/.test(source))) {
    throw new Error("the header's script-src must name no hash or nonce: hashes go in each page's own policy (src/lib/csp-hashes.mjs)");
  }
  return sources.filter((source) => source !== "'unsafe-inline'");
}

/** A page's own policy: the header's script sources, less 'unsafe-inline', and the page's hashes. */
export function pagePolicy(sources, hashes) {
  return `script-src ${[...sources, ...hashes].join(" ")}`;
}

/**
 * Where a page's policy goes: right after the <meta charset> that opens its
 * <head>, else right after <head>, else (a redirect page, which has no <head>
 * tag) right after the doctype.
 */
function policyIndex(html) {
  const head = /<head\b(?:[^>"']|"[^"]*"|'[^']*')*>/i.exec(html);
  if (head) {
    const after = head.index + head[0].length;
    const charset = /^\s*<meta\s+charset\s*=\s*["']?[\w-]+["']?\s*\/?>/i.exec(html.slice(after));
    return charset ? after + charset[0].length : after;
  }
  const doctype = /^\s*<!doctype[^>]*>/i.exec(html);
  if (doctype) return doctype[0].length;
  throw new Error("the page has no <head> and no doctype to put its policy after");
}

/** The page with its own policy written in, ahead of every script. */
export function addPagePolicy(html, sources) {
  if (html.match(META_POLICY)) throw new Error("the page already has a policy of its own");
  const at = policyIndex(html);
  const firstScript = html.search(/<script\b/i);
  if (firstScript !== -1 && firstScript < at) throw new Error("a script comes before the place for the page's policy");
  const meta = `<meta http-equiv="content-security-policy" content="${pagePolicy(sources, pageHashes(html))}">`;
  return html.slice(0, at) + meta + html.slice(at);
}

/**
 * What is wrong with a built page's own policy, as sentences; none when it
 * is right: there is exactly one, it comes before every script, and it is
 * exactly the header's sources and the hashes of the page's inline scripts.
 */
export function checkPage(html, sources) {
  const metas = [...html.matchAll(META_POLICY)];
  if (metas.length !== 1) return [`has ${metas.length} policies of its own, not 1`];
  const [meta] = metas;
  const problems = [];
  const firstScript = html.search(/<script\b/i);
  if (firstScript !== -1 && firstScript < meta.index) problems.push("has a script before its own policy");
  const content = /\scontent\s*=\s*"([^"]*)"/i.exec(meta[0])?.[1];
  let expected;
  try {
    expected = pagePolicy(sources, pageHashes(html));
  } catch (error) {
    return [...problems, error.message];
  }
  if (content !== expected) {
    const have = new Set((content ?? "").split(/\s+/));
    const missing = expected.split(/\s+/).filter((token) => !have.has(token));
    problems.push(
      missing.length
        ? `its own policy is missing ${missing.join(" ")}`
        : `its own policy is not the one expected (${content})`,
    );
  }
  return problems;
}

/** Every .html file under a folder, as paths. */
export async function htmlFiles(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => path.join(entry.parentPath, entry.name))
    .sort();
}

/** The Astro integration: writes each built page's own policy when the build ends. */
export function cspHashes() {
  return {
    name: "lit-csp-hashes",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const sources = pageScriptSources(await readFile(path.join(distDir, "_headers"), "utf8"));
        let pages = 0;
        let scripts = 0;
        for (const file of await htmlFiles(distDir)) {
          const html = await readFile(file, "utf8");
          let written;
          try {
            written = addPagePolicy(html, sources);
          } catch (error) {
            throw new Error(`${path.relative(distDir, file)}: ${error.message}`);
          }
          scripts += pageHashes(html).length;
          pages += 1;
          await writeFile(file, written);
        }
        logger.info(`wrote each page's script policy: ${pages} pages, ${scripts} inline script hashes`);
      },
    },
  };
}
