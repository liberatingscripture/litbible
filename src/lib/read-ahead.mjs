// src/lib/read-ahead.mjs
//
// What /read fetches ahead for the chapter a reader is about to pick (Q291;
// BVJ, 2026-12-02: on a first visit a chapter "loaded various pieces" after
// the crossfade). A chapter's page needs stylesheets and scripts /read does
// not, one lot naming the next, so on a first visit Search's place, the
// verse tools, and Study's side pane came in one after another. /read asks
// for them once it is drawn and idle (src/scripts/read-ahead.js), and they
// are in the browser's cache when the chapter opens. Nothing is run there:
// the files are only fetched.
//
// Their names are the build's, so the list is made when the build ends: the
// integration below reads the built chapter and /read, follows what their
// scripts import, and writes the list into /read's page in place of the
// `null` read.astro leaves. `npm run check:links` fails a build whose /read
// has no list, or names a file that isn't there.

import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** The chapter read for its files; every chapter's page needs the same ones. */
const CHAPTER = "john-1";
const PLACE = '<script type="application/json" id="read-ahead">';
const EMPTY = `${PLACE}null</script>`;

/** The stylesheets and module scripts of the build's own that a page names. */
export function pageAssets(html) {
  const names = (pattern) => [...html.matchAll(pattern)].map((m) => m[1]);
  return {
    css: names(/<link rel="stylesheet" href="\/_astro\/([^"]+\.css)"/g),
    js: names(/<script type="module" src="\/_astro\/([^"]+\.js)"/g),
  };
}

/** What a built script imports: at once, and when it is asked to. */
export function importsOf(code) {
  const now = new Set();
  const later = new Set();
  for (const [, asked, name] of code.matchAll(/\b(?:from|import)\s*(\(?)\s*["'`]\.\/([\w.$-]+\.js)["'`]/g)) (asked ? later : now).add(name);
  return { now: [...now], later: [...later] };
}

/**
 * Every script `names` need, themselves first, each once.
 * @param {string[]} names
 * @param {(name: string) => Promise<string>} load a script's text
 */
export async function scriptClosure(names, load) {
  const seen = [];
  const queue = [...names];
  while (queue.length) {
    const name = queue.shift();
    if (seen.includes(name)) continue;
    seen.push(name);
    queue.push(...importsOf(await load(name)).now);
  }
  return seen;
}

/**
 * The files a chapter's page needs that /read's does not: `page`, which every
 * reader's does, and `study`, which Study's two stages do on a computer
 * (src/scripts/desk-gate.js, desk/first-stage.js).
 * @param {string} distDir
 */
export async function readAheadFiles(distDir) {
  const text = (...parts) => readFile(path.join(distDir, ...parts), "utf8");
  const cache = new Map();
  const load = (name) => cache.get(name) ?? cache.set(name, text("_astro", name)).get(name);
  const read = pageAssets(await text("read", "index.html"));
  const chapter = pageAssets(await text(CHAPTER, "index.html"));
  const had = new Set([...read.css, ...(await scriptClosure(read.js, load))]);
  const fresh = (names) => names.filter((name) => !had.has(name) && had.add(name)).map((name) => `/_astro/${name}`);
  const scripts = await scriptClosure(chapter.js, load);
  const page = fresh([...chapter.css, ...scripts]);
  const askedFor = async (names, stem) => {
    for (const name of names) {
      const found = importsOf(await load(name)).later.find((later) => later.startsWith(`${stem}.`));
      if (found) return found;
    }
    return null;
  };
  const first = await askedFor(scripts, "first-stage");
  const second = first && (await askedFor([first], "shell"));
  const study = fresh(await scriptClosure([first, second].filter(Boolean), load));
  return { page, study: second ? study : [] };
}

/** The list a built /read carries, or null. */
export function listIn(html) {
  const at = html.indexOf(PLACE);
  if (at < 0) return null;
  const from = at + PLACE.length;
  return JSON.parse(html.slice(from, html.indexOf("</script>", from)));
}

/** What is wrong with a built /read's list, for `check:links`; "" when it is
 *  right, or there is no /read (which its own links say). */
export async function readAheadProblem(distDir) {
  const html = await readFile(path.join(distDir, "read", "index.html"), "utf8").catch(() => null);
  if (html === null) return "";
  const list = listIn(html);
  if (!list?.page?.length || !list.study?.length) return "/read has no list of the files a chapter needs";
  const built = new Set((await readdir(path.join(distDir, "_astro"))).map((name) => `/_astro/${name}`));
  const gone = [...list.page, ...list.study].filter((file) => !built.has(file));
  return gone.length ? `/read fetches ahead what isn't there: ${gone.join(", ")}` : "";
}

/** For astro.config.mjs.
 *  @returns {import("astro").AstroIntegration} */
export function readAhead() {
  return {
    name: "lit-read-ahead",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const file = path.join(distDir, "read", "index.html");
        try {
          const html = await readFile(file, "utf8");
          const list = await readAheadFiles(distDir);
          if (!html.includes(EMPTY) || !list.page.length || !list.study.length) throw new Error("nothing to list, or nowhere to put it");
          await writeFile(file, html.replace(EMPTY, () => `${PLACE}${JSON.stringify(list)}</script>`));
          logger.info(`/read fetches ahead ${list.page.length} files a chapter needs, and ${list.study.length} of Study's on a computer`);
        } catch (err) {
          // Without its list /read works as it did: a chapter fetches its own
          // files. The build goes on, and check:links says so in CI.
          logger.warn(`/read fetches nothing ahead: ${err instanceof Error ? err.message : err}`);
        }
      },
    },
  };
}
