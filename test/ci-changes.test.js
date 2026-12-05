// CI's change detection (scripts/ci-changes.mjs): which of ci.yml's checks a
// change needs. A wrong "skipped" would let a broken change merge green, so
// these hold every path rule and the fail-safe.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isDocOnly, plan, WORKERS } from "../scripts/ci-changes.mjs";

const NONE = { site: false, "contact-form": false, "notebook-service": false, "csp-reports": false };
const ALL = { site: true, "contact-form": true, "notebook-service": true, "csp-reports": true };

test("root Markdown and CLAUDE.md files are docs", () => {
  for (const file of [
    "STUDY-DESK.md",
    "STUDY-DESK-FIXES.md",
    "SITE-FEATHERBOA-BUILD.md",
    "API-2-FORMAT.md",
    "DISASTER-RECOVERY.md",
    "README.md",
    "CLAUDE.md",
    ".github/CLAUDE.md",
    "src/scripts/desk/CLAUDE.md",
    "public/greek/CLAUDE.md",
    "workers/CLAUDE.md",
  ]) {
    assert.equal(isDocOnly(file), true, file);
  }
});

test("site content, pages, and everything else are not docs", () => {
  for (const file of [
    "src/content/articles/one.md",
    "src/content/glossary/agape.md",
    "src/content/CLAUDE.md",
    "src/data/intros/john-intro.md",
    "src/data/release-notes-skip.md",
    "src/pages/CLAUDE.md",
    "src/pages/about.md",
    "workers/notebook-service/README.md",
    "scripts/reconcile/README.md",
    ".claude/skills/apps-studio/SKILL.md",
    "README.txt",
    "src/data/chapters/john-3.json",
  ]) {
    assert.equal(isDocOnly(file), false, file);
  }
});

test("a docs-only change runs only the Claude docs test", () => {
  assert.deepEqual(plan(["STUDY-DESK.md", "SITE-FEATHERBOA.md", "src/scripts/desk/CLAUDE.md"]), NONE);
});

test("one non-doc file runs the whole build", () => {
  assert.deepEqual(plan(["STUDY-DESK.md", "src/styles/desk.css"]), { ...NONE, site: true });
});

test("each Worker runs for its own folder only", () => {
  assert.deepEqual(plan(["workers/contact-form/src/index.js"]), { ...NONE, site: true, "contact-form": true });
  assert.deepEqual(plan(["workers/csp-reports/package-lock.json"]), { ...NONE, site: true, "csp-reports": true });
  assert.deepEqual(plan(["workers/notebook-service/wrangler.jsonc"]), { ...NONE, site: true, "notebook-service": true });
  // Workers' shared doc changes no Worker.
  assert.deepEqual(plan(["workers/CLAUDE.md"]), NONE);
});

test("the notebook service also runs for what its tests import from outside it", () => {
  for (const file of [
    "src/lib/desk-crypto.mjs",
    "test/fixtures/notebook-crypto-vectors.json",
    ".github/workflows/notebook-service-deploy.yml",
  ]) {
    assert.deepEqual(plan([file]), { ...NONE, site: true, "notebook-service": true }, file);
  }
});

test("a change to CI itself runs everything", () => {
  assert.deepEqual(plan([".github/workflows/ci.yml"]), ALL);
  assert.deepEqual(plan(["scripts/ci-changes.mjs"]), ALL);
});

test("unknown or empty changes run everything", () => {
  assert.deepEqual(plan(null), ALL);
  assert.deepEqual(plan([]), ALL);
});

test("every Worker in ci.yml is gated on its own output, and every Worker folder has a rule", () => {
  const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  for (const name of Object.keys(WORKERS)) {
    assert.ok(ci.includes(`needs.build.outputs.${name} != 'false'`), `ci.yml doesn't gate ${name}`);
    assert.ok(ci.includes(`${name}: \${{ steps.changes.outputs.${name} }}`), `build doesn't output ${name}`);
  }
  const folders = readFileSync(new URL("../.github/dependabot.yml", import.meta.url), "utf8")
    .match(/directory: "?\/workers\/[a-z-]+/g)
    .map((m) => m.replace(/.*\/workers\//, ""));
  for (const folder of folders) assert.ok(folder in WORKERS, `workers/${folder} has no rule in scripts/ci-changes.mjs`);
});
