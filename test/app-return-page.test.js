// The Android app's return address for Sign in with Apple,
// /app/sign-in/apple/ (src/pages/CLAUDE.md, "The apps' return address").
// Apple's code and token arrive after the `#`, so the page runs no script and
// sends nothing; it is noindex and out of the sitemap. Its headers apply only
// on the deployed site, and Cloudflare injects its analytics beacon only
// there, so a slip shows on no preview: these hold the page's source, the
// `/app/*` rule in public/_headers, and the real sitemap filter.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import config from "../astro.config.mjs";

const read = (file) => readFileSync(fileURLToPath(new URL(`../${file}`, import.meta.url)), "utf8");
const page = read("src/pages/app/sign-in/apple.astro").replace(/\r\n/g, "\n");
// The page's frontmatter (its imports and its comment) and its markup.
const [, frontmatter, markup] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(page);
const quiet = { info() {}, warn() {}, error() {} };

/** public/_headers as its rules, in file order: { path, lines } (header lines, trimmed). */
function headerRules() {
  const rules = [];
  for (const line of read("public/_headers").split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(line)) rules.push({ path: line.trim(), lines: [] });
    else rules.at(-1).lines.push(line.trim());
  }
  return rules;
}

test("the page runs no script and brings in nothing that could", () => {
  assert.doesNotMatch(markup, /<script/i, "no script element, inline or bundled");
  assert.doesNotMatch(markup, /set:html|define:vars|is:inline|\son[a-z]+=/i, "nothing that writes or runs markup");
  const imports = [...frontmatter.matchAll(/^import\s+(.+)$/gm)].map(([, what]) => what);
  assert.ok(imports.length > 0);
  for (const what of imports) {
    // A component or a layout can carry a script of its own (Layout.astro's
    // pre-paint script reads the whole address), so only stylesheets come in.
    assert.match(what, /^"[^"]+\.css";$/, `imports a stylesheet only: ${what}`);
  }
});

test("the page is noindex, sends no referrer, and stays out of Pagefind", () => {
  assert.match(markup, /<meta name="robots" content="noindex,nofollow" \/>/);
  assert.match(markup, /<meta name="referrer" content="no-referrer" \/>/);
  assert.doesNotMatch(markup, /data-pagefind-body/);
});

test("the /app/* rule comes after /* and replaces its policies with one that allows no script and no request out", () => {
  const rules = headerRules();
  const all = rules.findIndex((rule) => rule.path === "/*");
  const app = rules.findIndex((rule) => rule.path === "/app/*");
  assert.ok(all >= 0 && app >= 0, "both rules are there");
  // A `!` detaches only what an earlier rule added.
  assert.ok(app > all, "/app/* comes after /*");

  const { lines } = rules[app];
  for (const name of ["Content-Security-Policy", "Content-Security-Policy-Report-Only", "Reporting-Endpoints", "Referrer-Policy"]) {
    assert.ok(lines.includes(`! ${name}`), `detaches ${name}`);
  }
  const value = (name) => {
    const found = lines.filter((line) => line.startsWith(`${name}: `));
    assert.equal(found.length, 1, `sets ${name} once`);
    return found[0].slice(name.length + 2);
  };

  const policy = new Map(
    value("Content-Security-Policy")
      .split(";")
      .map((directive) => directive.trim().split(/\s+/))
      .map(([name, ...sources]) => [name, sources]),
  );
  assert.deepEqual(policy.get("default-src"), ["'none'"]);
  // Anything not named falls back to 'none': no script, fetch, frame, worker, or media.
  assert.deepEqual([...policy.keys()].sort(), [
    "base-uri",
    "default-src",
    "font-src",
    "form-action",
    "frame-ancestors",
    "img-src",
    "style-src",
  ]);
  assert.deepEqual(policy.get("img-src"), ["'self'"]);
  assert.deepEqual(policy.get("font-src"), ["'self'"]);
  assert.deepEqual(policy.get("style-src"), ["'self'", "'unsafe-inline'"]);
  for (const name of ["base-uri", "form-action", "frame-ancestors"]) assert.deepEqual(policy.get(name), ["'none'"]);
  assert.equal(lines.some((line) => /^Content-Security-Policy-Report-Only:/.test(line)), false);

  assert.equal(value("Referrer-Policy"), "no-referrer");
  // no-transform is what stops Cloudflare injecting its Web Analytics beacon.
  assert.ok(value("Cache-Control").split(/,\s*/).includes("no-transform"));
});

test("the sitemap leaves out /app/ and keeps /apps/ and /app-support/", async (t) => {
  const dist = await mkdtemp(path.join(tmpdir(), "app-return-sitemap-"));
  t.after(() => rm(dist, { recursive: true, force: true }));
  const addresses = ["apps", "app-support", "app/sign-in/apple"];
  const { hooks } = config.integrations.find((each) => each.name === "@astrojs/sitemap");

  // The three hooks @astrojs/sitemap builds its list from, as in
  // test/claude-docs-guard.test.js.
  await hooks["astro:config:done"]({
    config: { site: config.site, base: "/", trailingSlash: "ignore", build: { format: "directory" } },
  });
  await hooks["astro:routes:resolved"]({
    routes: addresses.map((address) => ({
      type: "page",
      pathname: `/${address}`,
      pattern: `/${address}`,
      generate: () => `/${address}`,
      fallbackRoutes: [],
    })),
  });
  await hooks["astro:build:done"]({
    dir: pathToFileURL(dist + path.sep),
    pages: addresses.map((address) => ({ pathname: `${address}/` })),
    logger: quiet,
  });

  const xml = await readFile(path.join(dist, "sitemap-0.xml"), "utf8");
  assert.ok(xml.includes(`<loc>${config.site}/apps/</loc>`), xml);
  assert.ok(xml.includes(`<loc>${config.site}/app-support/</loc>`), xml);
  assert.ok(!xml.includes("/app/"), xml);
});
