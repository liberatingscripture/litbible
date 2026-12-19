// test/desk-spare-key-words.test.js
//
// Step SK5 of the spare key: what the pages may promise at each setting
// (STUDY-DESK-LEGAL-RESEARCH.md, question 16). By default LIT's service keeps
// a spare key to a synced notebook and so can open it; "only you can open
// your notes, not even LIT Bible" is true only with "End-to-end encryption" on. So
// every sentence that says who can open a notebook names its setting in the
// sentence itself, and the old flat promises are gone, on /privacy, /terms/,
// the help page, /delete-account/, the first-time card, the tour, My
// Notebook's first line, and the account pages.
//
// This reads source text, which a test here usually shouldn't
// (src/scripts/desk/CLAUDE.md, "Tests"): the thing held is the wording of
// static pages, which no driven page would show differently.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { CARD_WORDS, TOUR_STEPS, backupLede, keptLine, notebookIntro, nudgeLine, stepBody } from "../src/lib/desk-first-use.mjs";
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

const PAGES = { "/privacy": page("privacy.astro"), "/terms/": page("terms.astro"), "the help page": page("desk/help.astro"), "/delete-account/": page("delete-account.astro") };

test("no page promises that LIT can't open a notebook without naming end-to-end encryption", () => {
  for (const [name, source] of Object.entries(PAGES)) held(name, prose(source));
  // The description in /privacy's head is read apart from the article.
  const description = PAGES["/privacy"].match(/const DESCRIPTION =\s*"([^"]+)"/)?.[1];
  assert.ok(description, "/privacy's description is one constant");
  held("/privacy's description", description);
});

test("each page says what is true under the default: our service keeps a spare key", () => {
  for (const [name, source] of Object.entries(PAGES)) assert.match(prose(source), /spare key/, name);
  const privacy = prose(PAGES["/privacy"]);
  assert.match(privacy, /It means our service can open your notebook\./);
  assert.match(privacy, /No person at the Liberating Scripture Collective opens or reads a notebook, and no tool lets anyone\./);
  assert.match(privacy, /A copy of our database, or of its backups, opens nothing/);
  assert.match(privacy, /a court could also make us open your notebook/);
  assert.match(prose(PAGES["/terms/"]), /We never open a notebook to decide/);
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

test("the card, the tour, and My Notebook's first line are true at either setting", () => {
  const said = [
    ...Object.values(CARD_WORDS.closed), ...Object.values(CARD_WORDS.open), CARD_WORDS.remind, CARD_WORDS.remindNote, CARD_WORDS.ways,
    nudgeLine(true), nudgeLine(false), keptLine(true), keptLine(false), notebookIntro(true), notebookIntro(false), backupLede(true), backupLede(false),
  ];
  for (const step of TOUR_STEPS) for (const view of step.views) said.push(stepBody(step, view), stepBody(step, view, { linked: true }));
  for (const text of said) held("first use", text);
  // The card's account choice names both settings, the default first.
  assert.match(CARD_WORDS.open.accountLead, /By default LIT Bible keeps a spare key/);
  assert.match(CARD_WORDS.open.accountLead, /With end-to-end encryption, only you can open your notes, not even LIT Bible\.$/);
  // A linked browser can't be told which setting it has here, so it is told where that shows.
  assert.match(notebookIntro(true), /your account page says whether end-to-end encryption is on\.$/);
});

test("the account pages' sentences name the setting too, and setup says the service can open the notebook", () => {
  const said = [...Object.values(WORDS), signOutAsk("device"), signOutAsk("account"), signOutAsk("spare"), signOutRemovesAsk("device"), signOutRemovesAsk("spare"), signOutUnsentAsk(2), removeAsk("Chrome on Windows"), removeAsk("Chrome on Windows", { spare: true })];
  // The one sentence that stands under its own heading, "End-to-end encryption," and shows only while the option is on.
  for (const text of said) held("the account pages", text, { allow: ["Only you can open your notes, not even LIT Bible."] });
  assert.equal(WORDS.e2eOn, "On. Only you can open your notes, not even LIT Bible.");
  // Pressing the setup button is the reader's consent to a notebook the service can open (the research's question 10).
  assert.match(WORDS.setupSpare, /LIT Bible keeps a spare key/);
  assert.match(WORDS.setupSpare, /That means our service can open your notebook\. No person at the Liberating Scripture Collective opens or reads it, and no tool lets anyone\.$/);
});
