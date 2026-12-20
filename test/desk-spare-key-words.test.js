// test/desk-spare-key-words.test.js
//
// Step SK5 of the spare key: what the pages may promise at each setting
// (STUDY-DESK-LEGAL-RESEARCH.md, question 16). By default LIT's service keeps
// a spare key to a synced notebook and so can open it; "only you can open
// your notes, not even LIT Bible" is true only with "End-to-end encryption" on. So
// every sentence that says who can open a notebook names its setting in the
// sentence itself, and the old flat promises are gone, on /privacy, /terms/,
// the help page, /delete-account/, Study's empty state, the Notebook's foot
// line and Back up window, the tour, and the account pages. (On `main` the
// first-time card and My Notebook's first line were held too; Featherboa took
// both away.)
//
// This reads source text, which a test here usually shouldn't
// (src/scripts/desk/CLAUDE.md, "Tests"): the thing held is the wording of
// static pages, which no driven page would show differently.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { ACCOUNT_LINE, FIRST_VISIT, KEPT_HERE, KEPT_LINKED, TOUR_STEPS, backupLede, savedLine, stepBody } from "../src/lib/desk-first-use.mjs";
import { WORDS, removeAsk, signOutAsk, signOutRemovesAsk, signOutUnsentAsk } from "../src/lib/desk-account-words.mjs";

const page = (name) => readFileSync(new URL(`../src/pages/${name}`, import.meta.url), "utf8");

/** Markup as prose: without comments, scripts, tags, or template expressions. */
function plain(markup) {
  return markup
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^{}]*\}/g, " ")
    .replace(/\s+/g, " ");
}

/** A page's prose: its article. */
const prose = (source) => plain(source.slice(source.indexOf("<article"), source.indexOf("</article>")));

/** Sentences, roughly: split after a period, question mark, or exclamation point that a capital follows. */
const sentences = (text) => String(text).split(/(?<=[.?!][”)]?)\s+(?=[“A-Z])/);

/** A promise that LIT Bible is kept out, which holds only with the option on. */
const CLAIM = /only you can open|not even LIT|we can’t (?:read|open)|can’t recover it|never have (?:that|your notebook’s) key|nothing (?:we have|that) opens/i;
/** What names the setting. */
const SETTING = /end-to-end encryption/i;
/** Promises that were true for every reader before the spare key, and are false under the default. */
const GONE = /key we never have|never have that key|locked so that we can’t read|zero-knowledge/i;

function held(name, text, { allow = [] } = {}) {
  assert.doesNotMatch(text, GONE, `${name}: a promise the default doesn't keep`);
  // Three names (BVJ, 2026-12-14): the organization is the Liberating Scripture Collective, the site is LIT Bible,
  // and LIT alone is the translation.
  assert.doesNotMatch(text, /\bat LIT\b(?! Bible)/, `${name}: people are at the Liberating Scripture Collective, not “at LIT”`);
  assert.doesNotMatch(
    text,
    /not even LIT\b(?! Bible)|\bLIT\b(?! Bible)(?:’s spare key| (?:keeps|will keep|now keeps|can’t keep) a spare key)/,
    `${name}: what keeps a spare key is “LIT Bible”; “LIT” alone is the translation`,
  );
  for (const sentence of sentences(text)) {
    if (!CLAIM.test(sentence) || allow.includes(sentence.trim())) continue;
    assert.match(sentence, SETTING, `${name}: this sentence says LIT Bible is kept out without naming the setting: “${sentence.trim()}”`);
  }
}

const PAGES = { "/privacy": page("privacy.astro"), "/terms/": page("terms.astro"), "the help page": page("study/help.astro"), "/delete-account/": page("delete-account.astro") };

test("no page promises that LIT can't open a notebook without naming end-to-end encryption", () => {
  for (const [name, source] of Object.entries(PAGES)) held(name, prose(source));
  // The description in /privacy's head is read apart from the article.
  const description = PAGES["/privacy"].match(/const DESCRIPTION =\s*"([^"]+)"/)?.[1];
  assert.ok(description, "/privacy's description is one constant");
  held("/privacy's description", description);
});

test("What's New's entries hold to it too: the launch's says what accounts keep", async () => {
  const { WHATS_NEW } = await import("../src/lib/whats-new.mjs");
  for (const entry of WHATS_NEW) {
    const parts = [entry.parts ?? [], ...(entry.sections ?? []).map((s) => s.parts ?? [])].flat();
    const html = [entry.summary, ...(entry.sections ?? []).flatMap((s) => s.text ?? []), ...parts.map((p) => p.text), ...(entry.body ?? [])];
    held(`What's New's ${entry.id}`, html.join(" ").replace(/<[^>]+>/g, " "));
  }
  const launch = WHATS_NEW.find((e) => e.id === "study-opening");
  const words = JSON.stringify(launch);
  assert.match(words, /by default LIT Bible keeps a spare key/, "the default first");
  assert.match(words, /Turn on end-to-end encryption[^"]*only you can open it, not even LIT Bible/);
});

test("each page says what is true under the default: our service keeps a spare key", () => {
  for (const [name, source] of Object.entries(PAGES)) assert.match(prose(source), /spare key/, name);
  const privacy = prose(PAGES["/privacy"]);
  assert.match(privacy, /It means our service can open your Notebook\./);
  assert.match(privacy, /No person at the Liberating Scripture Collective opens or reads a Notebook, and no tool lets anyone\./);
  assert.match(privacy, /A copy of our database, or of its backups, opens nothing/);
  assert.match(privacy, /a court could also make us open your Notebook/);
  assert.match(prose(PAGES["/terms/"]), /We never open a Notebook to decide/);
});

test("the summary lines describe the default first", () => {
  const source = PAGES["/privacy"];
  const short = plain(source.slice(source.indexOf('id="privacy-short"'), source.indexOf('id="privacy-scope"')));
  assert.ok(short.indexOf("spare key") > -1 && short.indexOf("spare key") < short.indexOf("end-to-end encryption"), "“In short” names the spare key before the option");
  const description = source.match(/const DESCRIPTION =\s*"([^"]+)"/)[1];
  assert.ok(description.indexOf("spare key") < description.indexOf("end-to-end encryption"));
});

test("both policies carry one effective date, in the page and in its data, with what changed", () => {
  for (const name of ["/privacy", "/terms/"]) {
    const source = PAGES[name];
    const effective = source.match(/const EFFECTIVE = \{ iso: "(\d{4}-\d{2}-\d{2})", words: "([^"]+)" \};/);
    assert.ok(effective, `${name}: one constant holds the date`);
    const [, iso, words] = effective;
    const said = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
    assert.equal(words, said, `${name}: the date in words is the date in the data`);
    assert.match(source, /"dateModified": EFFECTIVE\.iso/, `${name}: the JSON-LD's date`);
    assert.match(source, /Effective date: <time datetime=\{EFFECTIVE\.iso\}>\{EFFECTIVE\.words\}<\/time>/, `${name}: the date shown`);
    assert.match(source, /<strong>What changed<\/strong> on\s+<time datetime=\{EFFECTIVE\.iso\}>/, `${name}: what changed, by that date`);
  }
});

test("the policies' new copy keeps the site's conventions", () => {
  for (const name of ["/privacy", "/terms/", "/delete-account/"]) {
    const text = prose(PAGES[name]);
    assert.doesNotMatch(text, /—/, `${name}: no em dash`);
    assert.doesNotMatch(text, /”[.,]/, `${name}: periods and commas go inside a closing quote`);
    assert.doesNotMatch(text, /["']/, `${name}: curly quotes only`);
  }
});

test("the policies use Featherboa's names: “Notebook” with its capital, and “Study” (BVJ, 2026-12-15)", () => {
  // Step SK5 was written on main, where the rule was “notebook” and “the Study Desk.” BVJ took Featherboa's names
  // for these pages too (queue Q382): “Notebook” takes its capital in all a reader sees (Q416), and the workspace
  // is “Study” (CT-16). Read as prose, so a name broken across two lines of markup is still found.
  const said = Object.fromEntries(["/privacy", "/terms/", "/delete-account/"].map((name) => [name, prose(PAGES[name])]));
  said["/privacy's description"] = PAGES["/privacy"].match(/const DESCRIPTION =\s*"([^"]+)"/)[1];
  const terms = [...PAGES["/terms/"].matchAll(/description(?:=|": )"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(terms.length, 2, "/terms/ says its description twice: the page's and its data's");
  said["/terms/' descriptions"] = terms.join(" ");
  for (const [name, text] of Object.entries(said)) {
    assert.doesNotMatch(text, /\bnotebooks?\b/, `${name}: “Notebook” takes its capital`);
    assert.doesNotMatch(text, /\bStudy Desk\b/, `${name}: the workspace is “Study”`);
    assert.doesNotMatch(text, /\b(?:Chapter|Read) View\b|\bScripture pages?\b/, `${name}: a retired page's name`);
  }
});

test("the empty state, the foot line, the backup lines, and the tour are true at either setting", () => {
  const now = Date.now();
  const said = [
    ...Object.values(FIRST_VISIT), ACCOUNT_LINE, KEPT_HERE, KEPT_LINKED, backupLede(true), backupLede(false),
    savedLine(null, now), savedLine(null, now, { linked: true }),
  ];
  for (const step of TOUR_STEPS) for (const view of step.views) said.push(stepBody(step, view), stepBody(step, view, { linked: true }));
  for (const text of said) held("first use", text);
  // A linked browser can't be told which setting it has here, so it is told where that shows.
  const kept = TOUR_STEPS.find((step) => step.id === "kept");
  assert.ok(kept, "the tour has its kept step");
  for (const view of kept.views) {
    assert.match(stepBody(kept, view, { linked: true }), /Your account page says whether end-to-end encryption is on\./);
  }
});

test("the account pages' sentences name the setting too, and setup says the service can open the notebook", () => {
  const said = [...Object.values(WORDS), signOutAsk("device"), signOutAsk("account"), signOutAsk("spare"), signOutRemovesAsk("device"), signOutRemovesAsk("spare"), signOutUnsentAsk(2), removeAsk("Chrome on Windows"), removeAsk("Chrome on Windows", { spare: true })];
  // The one sentence that stands under its own heading, "End-to-end encryption," and shows only while the option is on.
  for (const text of said) held("the account pages", text, { allow: ["Only you can open your notes, not even LIT Bible."] });
  assert.equal(WORDS.e2eOn, "On. Only you can open your notes, not even LIT Bible.");
  // Pressing the setup button is the reader's consent to a notebook the service can open (the research's question 10).
  assert.match(WORDS.setupSpare, /LIT Bible keeps a spare key/);
  assert.match(WORDS.setupSpare, /That means our service can open your Notebook\. No person at the Liberating Scripture Collective opens or reads it unless required by law\.$/);
});
