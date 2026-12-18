// test/privacy-request-record.test.js
//
// What /privacy says of Cloudflare's own record of requests
// (src/pages/CLAUDE.md, "The privacy page and the Terms of Use," rule 10;
// STUDY-DESK-LEGAL-RESEARCH.md, question 20). Cloudflare keeps a record of
// every request to litbible.net, and LIT Bible's account shows about 30 days
// of it: the IP address, the user agent, the host and path, and the time
// (BVJ opened a row on 2026-12-17). So the page says what LIT Bible can see,
// once, and no sentence says an address is kept nowhere: one that says it
// isn't kept is about our own code and names it. On Featherboa the pages use
// the site's names (rule 8), so a quoted "Notebook" takes its capital.
//
// This reads source text, which a test here usually shouldn't
// (src/scripts/desk/CLAUDE.md, "Tests"): the thing held is the wording of
// static pages, which no driven page would show differently.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

/** Markup as prose: without comments, scripts, tags, or template expressions. */
function plain(markup) {
  return markup
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^{}]*\}/g, " ")
    .replace(/\s+/g, " ")
    // A link's closing tag leaves a space before the mark that follows it.
    .replace(/ ([.,;:)])/g, "$1");
}

const PRIVACY = read("../src/pages/privacy.astro");
const DELETE = read("../src/pages/delete-account.astro");

/** A section of a page's prose, from one heading's id to the next. */
const section = (source, from, to) => plain(source.slice(source.indexOf(`id="${from}"`), source.indexOf(`id="${to}"`)));

const privacy = plain(PRIVACY.slice(PRIVACY.indexOf("<article"), PRIVACY.indexOf("</article>")));
const collect = section(PRIVACY, "privacy-collect", "privacy-accounts");
const accounts = section(PRIVACY, "privacy-accounts", "privacy-legal");

test("one paragraph says what LIT Bible can see of a request, and how it is used", () => {
  // The other sentences link to it by this id.
  assert.match(PRIVACY, /<p id="privacy-requests">\s*<strong>The record of requests:<\/strong>/);
  const record = collect.slice(collect.indexOf("The record of requests:"), collect.indexOf("Security reports:"));
  assert.match(record, /each request to this site arrives with the IP address it came from and the kind of browser or app that sent it\./);
  assert.match(record, /Cloudflare, the hosting provider, keeps its own record of requests for security and performance, subject to Cloudflare’s privacy policy\./);
  assert.match(
    record,
    /For about 30 days we can see requests in that record: the IP address each came from, its country and network, the kind of browser or app, the page or file asked for, and when\./,
  );
  // Everything that answers on litbible.net is in it: the pages, the apps' files, both Workers' routes, the service.
  assert.match(record, /That covers the pages of this site, the files the apps download, the forms, the security reports described next, and the account service\./);
  assert.match(record, /We use it only to keep the site working and safe, and never to follow what a reader reads\./);
});

test("no sentence says an address is kept nowhere", () => {
  // What the page said until 2026-12-18, each true of our own code and short of what the record shows us.
  assert.doesNotMatch(privacy, /that count is all/);
  assert.doesNotMatch(privacy, /may log basic request data/);
  assert.doesNotMatch(privacy, /and no record of where you connect from/);
  assert.doesNotMatch(privacy, /we do not store or log it/);
  assert.doesNotMatch(privacy, /The site collects personal information only when you choose to give it:/);
  // Each sentence that says an address isn't kept names whose keeping it means, and the record beside it.
  const short = section(PRIVACY, "privacy-short", "privacy-scope");
  assert.match(short, /with one exception that every website shares: each request arrives with an IP address and the kind of browser or app that sent it\./);
  assert.match(short, /Cloudflare, which hosts this site, keeps its own record of requests, and for about 30 days we can see it\./);
  assert.match(short, /Our service itself keeps no record of where you connect from, though it is in Cloudflare’s record of requests, which we can see for about 30 days\./);
  assert.match(collect, /Apart from the record of requests described below, the site collects personal information only when you choose to give it:/);
  assert.match(collect, /what we keep from a report never includes it, your browser’s full identification, or anything else about you or your device\./);
  assert.match(collect, /The request that brings a report is in Cloudflare’s record of requests like any other, as described above\./);
  assert.match(
    accounts,
    /The service doesn’t keep or log the address your requests come from\. Cloudflare counts requests by address for one minute, to slow down floods, and keeps its own record of requests, which “What can still be seen,” below, describes\./,
  );
});

test("the account's sections name the record: what can be seen, for how long, and that a demand could reach it", () => {
  const seen = accounts.slice(accounts.indexOf("What can still be seen."), accounts.indexOf("How long each thing is kept:"));
  assert.match(seen, /Cloudflare sees the address and time of each request as it passes, and keeps the record of requests described above\./);
  assert.match(seen, /For about 30 days we can see there the address a request to the service came from, when, and what it asked the service for\./);
  // The service's routes with an id in the path (/devices/:id, /approvals/:id, /ways/:id), in a reader's words.
  assert.match(
    seen,
    /For a few kinds of request \(naming or removing a device, a device’s request to join your Notebook and its answer, and removing a way to sign in\), what was asked for includes the id of that device, request, or way to sign in, and we could match that id to an account\./,
  );
  const kept = accounts.slice(accounts.indexOf("How long each thing is kept:"), accounts.indexOf("Deleting your account."));
  assert.match(kept, /request counts by address: one minute; Cloudflare’s record of requests: what we can see of it reaches back about 30 days;/);
  const legal = section(PRIVACY, "privacy-legal", "privacy-reading-data");
  assert.match(legal, /“What the service keeps, and can read,” and what Cloudflare’s record of requests shows us, for the 30 days or so it reaches back\./);
  const choices = section(PRIVACY, "privacy-choices", "privacy-children");
  assert.match(choices, /Security reports, request counts, and Cloudflare’s record of requests, to keep the site working and safe\./);
});

test("the service's routes still carry the ids the page names", () => {
  // If these move into a request's body, "What can still be seen" loses its sentence (rule 10).
  const routes = read("../workers/notebook-service/src/index.js");
  for (const route of ['"/devices/:id"', '"/approvals/:id"', '"/ways/:id"']) assert.ok(routes.includes(route), route);
});

test("/delete-account/ lists the record among what is not deleted, and the runbook among what exists to give", () => {
  const stays = section(DELETE, "delete-kept", "delete-after");
  assert.match(
    stays,
    /Cloudflare’s record of requests\. Cloudflare, which runs our service, keeps its own record of the requests your devices made: when, from which IP address, and what each asked for\. It holds nothing that is in your Notebook, and deleting your account doesn’t reach it\. We can see it for about 30 days; our Privacy Policy says what it shows\./,
  );
  assert.match(DELETE, /href="\/privacy\/#privacy-requests"/);
  // The page and the runbook change together (rule 2).
  const recovery = read("../DISASTER-RECOVERY.md");
  const demand = recovery.slice(recovery.indexOf("**A legal demand**: a warrant"), recovery.indexOf("**Someone got into the service**"));
  assert.match(demand, /5\. \*\*What exists to give\.\*\*[\s\S]*\*\*And Cloudflare's own record of requests\*\*/);
});

test("the change is said at the top of the page, under the date it moved to", () => {
  const iso = PRIVACY.match(/const EFFECTIVE = \{ iso: "(\d{4}-\d{2}-\d{2})"/)[1];
  assert.ok(iso >= "2026-12-18", "the day the record of requests was written in, or a later change's");
  const top = plain(PRIVACY.slice(PRIVACY.indexOf("What changed"), PRIVACY.indexOf('id="privacy-short"')));
  assert.match(top, /this policy now says what Cloudflare, which hosts this site, lets us see of the requests that reach it\./);
  assert.match(top, /Nothing new is kept: until now this policy said only that Cloudflare may log request data, and not that we can see it\./);
  // The notice's change keeps its 30 days at the top, under its own date.
  assert.match(top, /Before that, on December 17, 2026: our service can now put a notice on your devices/);
});
