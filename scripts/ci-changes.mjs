// CI's change detection: which of ci.yml's checks a change needs. The `build`
// job runs this first and gates its own steps and the three Worker jobs on
// the answer (.github/CLAUDE.md, "What CI runs, and when").
//
// Fail-safe by design: whenever the changed files can't be listed exactly
// (an event other than a pull request or a push, a push of several commits,
// an empty diff, any git error), everything runs.
//
//   node scripts/ci-changes.mjs            # in CI: reads GITHUB_EVENT_NAME and
//                                          #   CI_BEFORE, writes GITHUB_OUTPUT
//   node scripts/ci-changes.mjs a.md b.js  # by hand: what these files would need

import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Paths whose change runs every check: the workflow and this script. */
const CI_FILES = [".github/workflows/ci.yml", "scripts/ci-changes.mjs"];

/**
 * Each Worker job and the paths it reads: its own folder, plus what its tests
 * import from outside it (workers/CLAUDE.md). Each Worker pins its own
 * wrangler in its own lockfile, so its folder covers that too.
 */
export const WORKERS = {
  "contact-form": ["workers/contact-form/"],
  "notebook-service": [
    "workers/notebook-service/",
    // The tests are a real client of the website's reference and replay the
    // vectors; config.test.js reads the deploy workflow.
    "src/lib/desk-crypto.mjs",
    "test/fixtures/notebook-crypto-vectors.json",
    ".github/workflows/notebook-service-deploy.yml",
  ],
  "csp-reports": ["workers/csp-reports/"],
};

/**
 * True for a file nothing in the build or the tests reads, save the Claude
 * docs test: a Markdown file at the repo's root (STUDY-DESK*.md, README.md,
 * CLAUDE.md, ...), or a CLAUDE.md anywhere but under src/pages/ (Astro makes
 * a page of it) or src/content/ (site content). Other Markdown under src/ is
 * the site's content (articles, glossary, intros) and always builds.
 */
export function isDocOnly(file) {
  if (!file.includes("/")) return file.endsWith(".md");
  if (!file.endsWith("/CLAUDE.md")) return false;
  return !file.startsWith("src/pages/") && !file.startsWith("src/content/");
}

/**
 * What a change needs. `files` is the list of changed paths, or null when it
 * couldn't be listed exactly. `site` false means a docs-only change: the build
 * job runs only the Claude docs test.
 */
export function plan(files) {
  const all = { site: true };
  for (const name of Object.keys(WORKERS)) all[name] = true;
  if (!files || files.length === 0) return all;
  const touches = (prefixes) =>
    files.some((f) => CI_FILES.includes(f) || prefixes.some((p) => (p.endsWith("/") ? f.startsWith(p) : f === p)));
  const out = { site: !files.every(isDocOnly) };
  for (const [name, prefixes] of Object.entries(WORKERS)) out[name] = touches(prefixes);
  return out;
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

/**
 * The files this run's change touched, or null when they can't be listed
 * exactly. A pull request's checkout is GitHub's merge commit, whose first
 * parent is the base branch's tip, so the diff against it is exactly what
 * merging would change. A push of one commit (a squash or a merge commit)
 * has the previous tip as HEAD's first parent; any other push is unknown.
 */
export function changedFiles(event, before) {
  try {
    if (event === "pull_request") {
      git("rev-parse", "--verify", "--quiet", "HEAD^2");
    } else if (event === "push") {
      if (!before || git("rev-parse", "HEAD^1") !== before) return null;
    } else {
      return null;
    }
    const out = git("diff", "--name-only", "--no-renames", "HEAD^1", "HEAD");
    return out ? out.split("\n") : [];
  } catch {
    return null;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const byHand = process.argv.slice(2);
  const files = byHand.length ? byHand : changedFiles(process.env.GITHUB_EVENT_NAME, process.env.CI_BEFORE);
  const result = plan(files);
  console.log(files ? `${files.length} changed file(s):\n  ${files.join("\n  ")}` : "Changed files unknown: running everything.");
  for (const [name, needed] of Object.entries(result)) console.log(`${name}: ${needed ? "runs" : "skipped"}`);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(result).map(([k, v]) => `${k}=${v}\n`).join(""));
  }
}
