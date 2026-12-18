// Where the site's content security policy reports go (Study Desk step 4i).
//
// public/_headers tells every browser to post a report to an address, and
// workers/csp-reports/ is the Worker that answers there. The two are deployed
// apart (the site by Cloudflare Pages, the Worker by hand), and a mismatch
// shows on no page: reports would go to an address nothing answers, and a
// week of "no reports" would read as a clean policy. So the pairing is held
// here, with the rules the browsers' documentation gives (public/CLAUDE.md,
// "Security headers / CSP").

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const read = (path) => readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), "utf8");

const headers = read("public/_headers");
/** The value of a header in the `/*` block (the first rule in the file). */
function header(name) {
  const block = headers.slice(0, headers.indexOf("\n\n"));
  const found = block.split("\n").filter((line) => line.startsWith(`  ${name}: `));
  assert.equal(found.length, 1, `${name} is set once for every path`);
  return found[0].slice(name.length + 4);
}

const worker = read("workers/csp-reports/wrangler.jsonc");
const route = /"routes":\s*\[\{\s*"pattern":\s*"([^"]+)"/.exec(worker)[1];
const ADDRESS = `https://${route}`;

test("the Worker answers at the site's own origin, on the path its code names", () => {
  assert.equal(ADDRESS, "https://litbible.net/csp-report");
  const origin = /"SITE_ORIGIN":\s*"([^"]+)"/.exec(worker)[1];
  const path = /export const PATH = "([^"]+)"/.exec(read("workers/csp-reports/src/http.js"))[1];
  assert.equal(origin + path, ADDRESS);
});

test("Reporting-Endpoints declares one endpoint, at the Worker's address, written in full", () => {
  const declared = header("Reporting-Endpoints");
  const [, name, address] = /^([a-z][a-z0-9-]*)="([^"]+)"$/.exec(declared);
  assert.equal(address, ADDRESS);
  // Safari supports the header but not an endpoint named "default" (browser-compat-data, 2026-11-24).
  assert.notEqual(name, "default");
});

test("the policy reports both ways: report-to for the browsers that know it, report-uri for the rest", () => {
  const [, name] = /^([a-z][a-z0-9-]*)=/.exec(header("Reporting-Endpoints"));
  const directives = header("Content-Security-Policy").split(";").map((directive) => directive.trim());
  assert.deepEqual(
    directives.filter((directive) => /^report-/.test(directive)),
    [`report-uri ${ADDRESS}`, `report-to ${name}`],
    "the policy names the Worker's address and the declared endpoint, last",
  );
  assert.deepEqual(directives.slice(-2), [`report-uri ${ADDRESS}`, `report-to ${name}`]);
  // It may not ask for a sample: a sample is a piece of the page or of what a reader typed.
  assert.ok(!header("Content-Security-Policy").includes("report-sample"), "the policy asks for no sample");
});

test("the whole policy is enforced (step 4i), with no report-only copy beside it", () => {
  const block = headers.slice(0, headers.indexOf("\n\n"));
  assert.ok(!/^\s+Content-Security-Policy-Report-Only:/m.test(block), "no report-only policy for every path");
  const policy = new Map(
    header("Content-Security-Policy")
      .split(";")
      .map((directive) => directive.trim().split(/\s+/))
      .map(([name, ...sources]) => [name, sources]),
  );
  // What would break a reader's page if it went missing, each seen on its page in a real browser.
  const has = (directive, ...sources) => {
    for (const source of sources) assert.ok(policy.get(directive)?.includes(source), `${directive} allows ${source}`);
  };
  assert.deepEqual(policy.get("default-src"), ["'self'"]);
  // Pagefind runs WebAssembly; Turnstile, the analytics beacon, and the donation box are scripts from outside.
  has("script-src", "'self'", "'wasm-unsafe-eval'", "https://challenges.cloudflare.com", "https://static.cloudflareinsights.com", "https://secure.givelively.org");
  // 'unsafe-inline' here only because each page's own policy takes it away (src/lib/csp-hashes.mjs, test/csp-hashes.test.js).
  has("script-src", "'unsafe-inline'");
  assert.ok(!policy.get("script-src").includes("'unsafe-eval'"), "no eval of script text");
  has("style-src", "'self'", "https://secure.givelively.org", "https://fonts.googleapis.com");
  has("font-src", "'self'", "https://fonts.gstatic.com");
  has("img-src", "'self'", "data:", "blob:");
  has("connect-src", "'self'", "https://notebook.litbible.net", "https://notebook-preview.litbible.net");
  has("frame-src", "https://challenges.cloudflare.com", "https://secure.givelively.org");
  // The four structural rules the enforced half always held.
  assert.deepEqual(policy.get("frame-ancestors"), ["'none'"]);
  assert.deepEqual(policy.get("object-src"), ["'none'"]);
  assert.deepEqual(policy.get("base-uri"), ["'self'"]);
  assert.deepEqual(policy.get("form-action"), ["'self'", "https://sibforms.com", "https://*.sibforms.com"]);
  // Left out on purpose (public/_headers says why): X's widget script and what Meta's in-app browser injects.
  for (const origin of ["https://platform.twitter.com", "https://connect.facebook.net"]) {
    assert.ok(!header("Content-Security-Policy").includes(origin), `${origin} is not allowed`);
  }
});

test("no line of _headers is over Cloudflare's 2,000 characters, where a rule would be dropped", () => {
  for (const line of headers.split("\n")) assert.ok(line.length <= 2000, `${line.slice(0, 60)}… is ${line.length} characters`);
});

test("the privacy page gives the number of days the Worker keeps a count", () => {
  const days = /export const KEEP_DAYS = (\d+);/.exec(read("workers/csp-reports/src/store.js"))[1];
  assert.match(read("src/pages/privacy.astro").replace(/\s+/g, " "), new RegExp(`counts are deleted after ${days} days`));
});

test("every Worker's rate limiter has a namespace of its own, so one never counts against another", () => {
  const ids = [];
  for (const name of readdirSync(fileURLToPath(new URL("../workers", import.meta.url)), { withFileTypes: true })) {
    if (!name.isDirectory()) continue;
    for (const file of ["wrangler.jsonc", "wrangler.toml"]) {
      let config;
      try {
        config = read(`workers/${name.name}/${file}`);
      } catch {
        continue;
      }
      for (const [, id] of config.matchAll(/namespace_id"?\s*[:=]\s*"(\d+)"/g)) ids.push(`${id}`);
    }
  }
  assert.ok(ids.length >= 6, `found ${ids.length} limiters`);
  assert.equal(new Set(ids).size, ids.length, `namespace ids: ${ids.join(", ")}`);
});
