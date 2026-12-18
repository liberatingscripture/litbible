// Each built page's own script policy (src/lib/csp-hashes.mjs; Study Desk
// step 4i, SEC9-4). The enforced policy in public/_headers keeps
// 'unsafe-inline' in script-src only because every page carries a policy of
// its own that names the same sources without it, plus the hashes of the
// page's inline scripts. These tests hold the pieces; scripts/check-links.mjs
// holds the built site after `npm run build`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  addPagePolicy,
  checkPage,
  cspHashes,
  inlineScripts,
  pageHashes,
  pagePolicy,
  pageScriptSources,
  scriptHash,
} from "../src/lib/csp-hashes.mjs";

const read = (file) => readFileSync(fileURLToPath(new URL(`../${file}`, import.meta.url)), "utf8");
const HEADERS = read("public/_headers");
const SOURCES = pageScriptSources(HEADERS);

const page = (head, body = "") =>
  `<!DOCTYPE html><html lang="en"> <head><meta charset="utf-8">${head}<title>T</title></head><body>${body}</body></html>`;

test("a script's hash is the one a browser computes (MDN's example)", () => {
  assert.equal(scriptHash("alert('Hello, world.');"), "'sha256-qznLcsROx4GACP2dm0UCKCzCG+HiZ1guq6ZZDob/Tng='");
});

test("line endings are hashed as the parser leaves them: CR LF and a lone CR become LF", () => {
  assert.equal(scriptHash("a\r\nb"), scriptHash("a\nb"));
  assert.equal(scriptHash("a\rb"), scriptHash("a\nb"));
  assert.notEqual(scriptHash("a\nb"), scriptHash("a\n b"));
});

test("only inline scripts that run are hashed: not a src, not a data block", () => {
  const html = page(
    [
      `<script>one()</script>`,
      `<script type="module">two()</script>`,
      `<script type="text/javascript">three()</script>`,
      `<script type=" Module ">four()</script>`,
      `<script type="importmap">{"imports":{}}</script>`,
      `<script src="/x.js"></script>`,
      `<script type="module" src="/_astro/y.js"></script>`,
      `<script type="application/ld+json">{"@type":"Book"}</script>`,
      `<script type="application/json" data-glossary-terms>{"a":1}</script>`,
      `<script data-note="a > b">five()</script>`,
    ].join(""),
  );
  assert.deepEqual(
    inlineScripts(html).map((script) => script.text),
    ["one()", "two()", "three()", "four()", `{"imports":{}}`, "five()"],
  );
});

test("a script whose end a browser might find elsewhere is refused, not guessed at", () => {
  assert.throws(() => inlineScripts(page(`<script><!-- <script>x()</script>`)), /can't be told for certain/);
});

test("a repeated script is named once", () => {
  assert.deepEqual(pageHashes(page(`<script>a()</script>`, `<script>a()</script><script>b()</script>`)), [
    scriptHash("a()"),
    scriptHash("b()"),
  ]);
});

test("the page's policy goes right after the charset, ahead of every script, and checks clean", () => {
  const html = page(`<script>theme()</script>`, `<script type="module">menu()</script>`);
  const written = addPagePolicy(html, SOURCES);
  const expected = `<meta charset="utf-8"><meta http-equiv="content-security-policy" content="${pagePolicy(SOURCES, [scriptHash("theme()"), scriptHash("menu()")])}"><script>theme()</script>`;
  assert.ok(written.includes(expected), written.slice(0, 400));
  assert.deepEqual(checkPage(written, SOURCES), []);
});

test("a redirect page with no <head> tag gets its policy after the doctype", () => {
  const html = `<!doctype html><title>Redirecting to: /read</title><meta http-equiv="refresh" content="0;url=/read"><body><a href="/read">Redirecting</a></body>`;
  const written = addPagePolicy(html, SOURCES);
  assert.ok(written.startsWith(`<!doctype html><meta http-equiv="content-security-policy" content="${pagePolicy(SOURCES, [])}"><title>`));
  assert.deepEqual(checkPage(written, SOURCES), []);
});

test("a page with a script ahead of the policy's place, or a policy already, is refused", () => {
  const early = `<!DOCTYPE html><html><script>x()</script><head><meta charset="utf-8"></head></html>`;
  assert.throws(() => addPagePolicy(early, SOURCES), /comes before/);
  const twice = addPagePolicy(page(""), SOURCES);
  assert.throws(() => addPagePolicy(twice, SOURCES), /already has a policy/);
});

test("the check finds a page with no policy, two, one after a script, or one missing a hash", () => {
  const html = page(`<script>theme()</script>`);
  assert.deepEqual(checkPage(html, SOURCES), ["has 0 policies of its own, not 1"]);

  const written = addPagePolicy(html, SOURCES);
  assert.deepEqual(checkPage(written.replace("</head>", `${written.match(/<meta http-equiv[^>]*>/)[0]}</head>`), SOURCES), [
    "has 2 policies of its own, not 1",
  ]);

  const late = written.replace(/(<meta http-equiv[^>]*>)(<script>theme\(\)<\/script>)/, "$2$1");
  assert.ok(checkPage(late, SOURCES).includes("has a script before its own policy"));

  // An inline script changed after its hash was written: the old hash no longer matches.
  const changed = written.replace("theme()", "theme(1)");
  assert.deepEqual(checkPage(changed, SOURCES), [`its own policy is missing ${scriptHash("theme(1)")}`]);

  // A source the header names that the page's policy left out.
  const narrowed = written.replace(" https://challenges.cloudflare.com", "");
  assert.deepEqual(checkPage(narrowed, SOURCES), ["its own policy is missing https://challenges.cloudflare.com"]);
});

test("the header's script-src keeps 'unsafe-inline' and no hash, and the page's sources are it without 'unsafe-inline'", () => {
  assert.ok(!SOURCES.includes("'unsafe-inline'"));
  assert.ok(SOURCES.includes("'self'"));
  const swap = (from, to) => HEADERS.replace(from, to);
  assert.throws(() => pageScriptSources(swap("script-src 'self' 'unsafe-inline'", "script-src 'self'")), /must keep 'unsafe-inline'/);
  assert.throws(
    () => pageScriptSources(swap("script-src 'self' 'unsafe-inline'", "script-src 'self' 'unsafe-inline' 'sha256-abc='")),
    /no hash or nonce/,
  );
  assert.throws(() => pageScriptSources(`/app/*\n  X: y\n\n${HEADERS}`), /must start with the \/\* rule/);
});

test("the build runs the step after the docs guard", () => {
  const config = read("astro.config.mjs");
  assert.match(config, /import \{ cspHashes \} from '\.\/src\/lib\/csp-hashes\.mjs';/);
  const guard = config.indexOf("claudeDocsGuard(),");
  const hashes = config.indexOf("cspHashes(),");
  assert.ok(guard > 0 && hashes > guard, "cspHashes() is registered, after claudeDocsGuard()");
});

test("the integration writes every page of a built site, which then checks clean", async (t) => {
  const dist = await mkdtemp(path.join(tmpdir(), "csp-hashes-"));
  t.after(() => rm(dist, { recursive: true, force: true }));
  await writeFile(path.join(dist, "_headers"), HEADERS);
  await mkdir(path.join(dist, "account"));
  await writeFile(path.join(dist, "index.html"), page(`<script>theme()</script>`, `<script type="module">menu()</script>`));
  await writeFile(path.join(dist, "account", "index.html"), page(`<script>theme()</script>`, `<script type="application/ld+json">{}</script>`));
  const logged = [];
  await cspHashes().hooks["astro:build:done"]({ dir: pathToFileURL(dist + path.sep), logger: { info: (line) => logged.push(line) } });
  for (const file of ["index.html", "account/index.html"]) {
    assert.deepEqual(checkPage(await readFile(path.join(dist, file), "utf8"), SOURCES), [], file);
  }
  assert.match(logged.join("\n"), /2 pages, 3 inline script hashes/);
});
