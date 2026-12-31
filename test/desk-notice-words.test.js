// test/desk-notice-words.test.js
//
// The service's notice, step 4 (the words): what /privacy, /terms/, and
// /delete-account/ promise now that the service can put a notice on a
// reader's devices (STUDY-DESK-ENCRYPTION.md, "A notice from the service,"
// "What the pages will say"; Fable's research, questions 9, 15, and 18,
// which is research, not legal advice). Step SK5 wrote these sentences to be
// true without the notice; this step strengthened them, named what the
// service and a syncing browser newly keep, and moved both effective dates.
// The runbook that keeps the promises (DISASTER-RECOVERY.md) changes with
// the page (src/pages/CLAUDE.md, rule 2), so it is held here too.
// On Featherboa the pages use the site's names (src/pages/CLAUDE.md, rule 8),
// so a quoted "Notebook" takes its capital.
//
// This reads source text, as test/desk-spare-key-words.test.js does: the
// thing held is the wording of static pages.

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
    .replace(/\s+/g, " ");
}

const PAGES = {
  "/privacy": read("../src/pages/privacy.astro"),
  "/terms/": read("../src/pages/terms.astro"),
  "/delete-account/": read("../src/pages/delete-account.astro"),
};
/** A page's prose: its article (a whole page's JSON-LD script would swallow the rest). */
const prose = (source) => plain(source.slice(source.indexOf("<article"), source.indexOf("</article>")));
const privacy = prose(PAGES["/privacy"]);
const terms = prose(PAGES["/terms/"]);
const deleteAccount = prose(PAGES["/delete-account/"]);
const recovery = read("../DISASTER-RECOVERY.md");

/** A section of a page's prose, from one heading's id to the next. */
function section(source, from, to) {
  return plain(source.slice(source.indexOf(`id="${from}"`), source.indexOf(`id="${to}"`)));
}

test("/privacy promises to tell a reader of a legal demand by a notice, and no longer says it can't", () => {
  const legal = section(PAGES["/privacy"], "privacy-legal", "privacy-reading-data");
  assert.match(
    legal,
    /Telling you\. Unless a court or the law forbids it, we will tell you about a demand for your account by a notice on your devices, before we hand anything over if we can and afterward if we can’t\. Your devices show it the next time you open LIT Bible while signed in\. We keep no email address for an account, so that notice is the one way we can reach you\./,
  );
  // Step SK5's fallback, written for a service that couldn't reach a reader, is gone.
  assert.doesNotMatch(privacy, /has no way yet to put a message|can’t promise to tell you about a demand|If that changes, this page will say so/);
  // The fight and the yearly count stand as SK5 wrote them.
  assert.match(legal, /We refuse or narrow a demand that isn’t valid/);
  assert.match(legal, /Each January we will say here how many demands/);
});

test("/privacy promises a notice after a break-in, beside the word at the top of the page", () => {
  assert.match(
    privacy,
    /If someone gets in\. If we learn that anyone got into the service in a way that could have exposed your Notebook or your account, we will say so at the top of this page, and say what we know, within days and not weeks\. We will also put a notice on your devices as soon as the service is safe to run\./,
  );
});

test("/privacy says a notice is the one way LIT Bible tells one reader something, and what a notice never does", () => {
  const accounts = section(PAGES["/privacy"], "privacy-accounts", "privacy-legal");
  assert.match(accounts, /A notice from us\. An account keeps no name or email address, so the one way we can tell you something about your account is a notice that our service puts on it and your devices show:/);
  // The four kinds, in the spec's words.
  assert.match(accounts, /that a court or a government has demanded information about your account, that your account is suspended, that someone got into the service, or that this policy or our Terms of Use change\./);
  // Where it shows, once (the mark is the account's).
  assert.match(accounts, /Your devices show it once, the next time you open LIT Bible there while signed in: on the website, on your account page, with a line on the page you are reading, and in each app\./);
  // A notice asks a reader for nothing, and opens one address at most, on this site (the spec's "What a notice is").
  assert.match(accounts, /It never asks you to type anything, sign in, or pay, and it never opens a page off this site\./);
  // The paragraph stands between "Getting your notebook back" and "If someone gets in."
  const order = ["Getting your Notebook back.", "A notice from us.", "If someone gets in."].map((s) => accounts.indexOf(s));
  assert.ok(order.every((i) => i > -1) && order[0] < order[1] && order[1] < order[2], "the paragraph is in its place");
});

test("/privacy names what the service newly keeps: a notice, the suspension, and the marks, each with how long", () => {
  const accounts = section(PAGES["/privacy"], "privacy-accounts", "privacy-legal");
  const keeps = accounts.slice(accounts.indexOf("What the service keeps, and can read."), accounts.indexOf("What the service keeps locked:"));
  assert.match(keeps, /a notice we have put on your account, if we ever have \(that a court or a government demanded information about your account, or that your account is suspended\): its words and when we wrote it; whether your account is suspended, and since when; and for each notice your devices have shown you, the ones we send to every reader included, when a device first showed it\./);
  const kept = accounts.slice(accounts.indexOf("How long each thing is kept:"), accounts.indexOf("Deleting your account."));
  assert.match(kept, /a notice put on your account alone: until 90 days after one of your devices shows it, or until you delete your account if none ever does; for a suspension, the notice and the note that your account is suspended stay until the suspension ends;/);
  assert.match(kept, /the note of when you were shown a notice that went to every reader: until you delete your account or we remove the notice;/);
  // The backup history's line is still last, and still ends the list.
  assert.ok(kept.indexOf("our database’s backup history") > kept.indexOf("we remove the notice;"));
});

test("/privacy's paragraph on lit-desk-sync names what a syncing browser keeps of the notices it showed", () => {
  const collect = section(PAGES["/privacy"], "privacy-collect", "privacy-accounts");
  const storage = collect.slice(collect.indexOf("lit-desk-sync"));
  assert.match(storage, /when a request is waiting on your account, when a device joins your Notebook, or that we have put a notice on your account, that database also keeps when it last checked and what it has already told you: times, the account’s own ids for them, and how the Notebook’s encryption was set when it last looked, never a device’s name or a notice’s words\./);
  assert.match(storage, /It also keeps the ids of the notices this browser has shown you and not yet been able to tell our service it did, so that it shows each once; an id is dropped once the service lists that notice as shown\./);
});

test("/terms/ says a suspended account's devices say so, and that we close one only after 30 days", () => {
  const fair = section(PAGES["/terms/"], "terms-fair", "terms-ends");
  assert.match(
    fair,
    /We may suspend or close an account used in these ways\. We never open a Notebook to decide; we decide only from how the service is being used\. If we suspend an account, your devices will say so the next time they try to sync, with the reason in a few words and how to write to us\. If you think we got it wrong, write to us and we will look again\. We close an account only after it has been suspended for 30 days, unless a court or the law requires it sooner\. Your Notebook stays on each of your devices\./,
  );
  // The carve-out for the service ending is untouched by this step (the spec's "Not changed by it").
  assert.match(terms, /at least 90 days before it ends, unless a security problem, a court, or the law requires us to act sooner/);
});

test("/delete-account/ lists the notices and the marks among what is deleted", () => {
  const deleted = section(PAGES["/delete-account/"], "delete-deleted", "delete-kept");
  assert.match(deleted, /every notice we put on the account, and the note of which notices it was shown;/);
  assert.ok(deleted.indexOf("every notice we put on the account") < deleted.indexOf("every signed-in session, on every device."));
});

test("the change moved both effective dates to one day, and each page's What changed names it", () => {
  const date = (name) => PAGES[name].match(/const EFFECTIVE = \{ iso: "(\d{4}-\d{2}-\d{2})"/)[1];
  // Both pages moved to 2026-12-17 together. /privacy has moved alone since (Cloudflare's record of
  // requests, test/privacy-request-record.test.js), so each is held to that day or a later one.
  for (const name of ["/privacy", "/terms/"]) assert.ok(date(name) >= "2026-12-17", `${name}: the notice's step is after step SK5's day`);
  const top = (name, until) => plain(PAGES[name].slice(PAGES[name].indexOf("What changed"), PAGES[name].indexOf(until)));
  assert.match(top("/privacy", 'id="privacy-short"'), /our service can now put a notice on your devices/);
  assert.match(top("/privacy", 'id="privacy-short"'), /Earlier, on December 15, 2026/, "step SK5's change stays at the top for its 30 days");
  assert.match(top("/terms/", 'id="terms-who"'), /your devices now say so the next time they try to sync/);
  assert.match(top("/terms/", 'id="terms-who"'), /Earlier, on December 15, 2026/);
});

test("the sentences about a notice name no setting wrongly, and the three names hold", () => {
  // A notice is shown at either setting; nothing here says who can open a notebook.
  for (const [name, text] of Object.entries({ "/privacy": privacy, "/terms/": terms, "/delete-account/": deleteAccount })) {
    for (const sentence of text.match(/[^.]*\bnotice\b[^.]*\./g) ?? []) {
      assert.doesNotMatch(sentence, /only you can open|not even LIT|we can’t (?:read|open)/i, `${name}: ${sentence.trim()}`);
    }
    assert.doesNotMatch(text, /\bLIT keeps\b|\bLIT puts\b|\bat LIT\b(?! Bible)/, `${name}: what puts a notice on an account is LIT Bible`);
  }
});

test("DISASTER-RECOVERY.md's runbook writes the notice the pages promise", () => {
  const demand = recovery.slice(recovery.indexOf("**A legal demand**: a warrant"), recovery.indexOf("**Someone got into the service**"));
  assert.match(demand, /8\. \*\*Tell the reader by a notice on their devices, unless a court or the\n\s+law forbids it\*\*/);
  assert.match(demand, /scripts\/notice\.mjs\n\s+demand/);
  for (const line of ["Before anything is handed over, wherever the demand leaves", "Afterward, where it couldn't be first", "Not while a court or the law forbids it.", "A request to preserve alone gets no notice by rule.", "Every demand is counted"]) {
    assert.ok(demand.includes(line), `the demand's step 8 says: ${line}`);
  }
  assert.doesNotMatch(demand, /Today there is no way|can't yet put a notice/);
  const breach = recovery.slice(recovery.indexOf("**Someone got into the service**"), recovery.indexOf("## Cloudflare"));
  assert.match(breach, /4\. \*\*Put a notice on every reader's devices once the service is safe to\n\s+run\*\*/);
  assert.match(breach, /scripts\/notice\.mjs breach/);
  assert.match(breach, /5\. \*\*Check what the law adds\.\*\*/);
});
