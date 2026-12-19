// test/desk-account-words.test.js
//
// The account pages' words and the small rules beside them
// (src/lib/desk-account-words.mjs): held to the site's conventions (curly
// quotes, no em dashes, periods and commas inside a closing quote), with what
// a device is first called, how a notice names it, and what a failed step
// says.

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  NAME_MAX, SWITCH_KEY, SWITCH_VALUES, WORDS, addAsk, addQuestion, askedWords, cleanName, deviceLine, deviceName, failureWords, newsWords, platformWords,
  pageService, readSwitchParam, removeAsk, renamedWords, signOutAsk, signedInWords, waitingWords, wayWords,
  HELD_KINDS, alreadyAsk, signOutRemovesAsk, signOutUnsentAsk,
} from "../src/lib/desk-account-words.mjs";

const UA = {
  chrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  edge: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
  firefox: "Mozilla/5.0 (X11; Linux x86_64; rv:131.0) Gecko/20100101 Firefox/131.0",
  safariMac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  safariPhone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  chromePhone: "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  chromebook: "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  // A Chromium browser that names no browser this list knows still ends "Safari/…".
  headless: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
};

/** Every sentence the module can say: the table, and each function over every case it words. */
function everySentence() {
  const said = Object.values(WORDS);
  said.push(signOutAsk("device"), signOutAsk("account"), signOutAsk(null), renamedWords("Study laptop"));
  said.push(signOutRemovesAsk("device"), signOutRemovesAsk("account"), signOutRemovesAsk("spare"), signOutRemovesAsk(null));
  said.push(signOutUnsentAsk(0), signOutUnsentAsk(1), signOutUnsentAsk(3));
  said.push(alreadyAsk({ note: 1 }), alreadyAsk({ note: 12, highlight: 5, bookmark: 2 }), alreadyAsk(Object.fromEntries(HELD_KINDS.map((kind) => [kind, 2]))));
  said.push(removeAsk("Chrome on Windows"), removeAsk(null), addAsk("Pixel 9", "android"), addAsk("", "web"));
  for (const through of ["passkey", "apple", "google", "preview", null]) {
    for (const created of ["2026-11-26T10:00:00Z", "2026-11-26T09:59:00Z", "2026-11-26T09:52:00Z"]) {
      const found = { request: { model: "Pixel 9", platform: "android" }, asked: { created, through, time: "2026-11-26T10:00:30Z" } };
      said.push(askedWords(found.asked), addQuestion(found), addQuestion(found, { shown: true }));
    }
  }
  said.push(deviceLine({ platform: "web", added: "2026-11-24T10:00:00Z", own: true, locale: "en-US" }));
  for (const what of ["delete", "replace"]) for (const mine of [true, false]) said.push(waitingWords({ what, mine, due: "2026-12-01T10:00:00Z" }, "en-US"));
  for (const how of ["approval", "recovery", "passkey", "setup"]) {
    said.push(newsWords({ what: "device", name: "Laptop", how, by: "d1", byName: "Desk computer", added: "2026-11-24T10:00:00Z" }, "en-US"));
    said.push(newsWords({ what: "device", name: null, how, by: "d1", byName: null, added: "2026-11-24T10:00:00Z" }, "en-US", { own: "d1" }));
  }
  for (const kind of ["recovery", "passkey"]) said.push(newsWords({ what: "holder", kind, byName: "Laptop", added: "2026-11-24T10:00:00Z" }, "en-US"));
  for (const kind of ["passkey", "apple", "google", "preview", "other"]) said.push(wayWords(kind), signedInWords(kind));
  for (const platform of ["ios", "android", "web", "other"]) said.push(platformWords(platform));
  said.push(failureWords({ name: "Offline" }), failureWords(new Error("anything else")), failureWords(null));
  for (const why of ["canceled", "exists", "unsupported", "failed"]) said.push(failureWords({ name: "PasskeyStopped", why }));
  for (const why of ["wrongCode", "noRecovery", "holderBroken", "approvalGone", "approvalForged", "holderNeeded", "behind", "other"]) said.push(failureWords({ name: "AccountStop", why }));
  const refusals = [
    ["passkey_refused", "unknown"], ["passkey_refused", "counter"], ["sign_in"], ["limited"], ["exists", "waiting"], ["exists", "notebook"], ["exists"], ["not_found"], ["gone"],
    ["old_key"], ["not_allowed"], ["not_open"], ["provider"], ["token_refused"], ["bad_request"], ["too_many"], ["anything_else"],
  ];
  for (const [word, about] of refusals) said.push(failureWords({ name: "AccountRefusal", word, about, is: (w, a) => w === word && (a === undefined || a === about) }));
  return said.filter((text) => typeof text === "string");
}

test("the words follow the site's conventions: curly quotes, no em dashes, punctuation inside a closing quote", () => {
  const said = everySentence();
  assert.ok(said.length > 150, `the sweep reads the whole table (${said.length} sentences)`);
  for (const text of said) {
    assert.ok(text.length > 0, "no empty sentence");
    assert.doesNotMatch(text, /["']/, `a straight quote in: ${text}`);
    assert.doesNotMatch(text, /—/, `an em dash in: ${text}`);
    assert.doesNotMatch(text, /”[.,]/, `a period or comma outside its closing quote in: ${text}`);
    assert.doesNotMatch(text, / {2}|^\s|\s$/, `stray spaces in: ${text}`);
    assert.doesNotMatch(text, /\b(colour|favour|behaviour|centre|cancelled|grey)\b/i, `a British spelling in: ${text}`);
  }
});

test("every sentence for a step that failed says what happened to the reader's work, or what to do next", () => {
  for (const why of ["canceled", "failed"]) assert.match(failureWords({ name: "PasskeyStopped", why }), /nothing was changed/);
  assert.match(failureWords({ name: "Offline" }), /Nothing was changed\.$/);
  assert.match(failureWords({ name: "AccountStop", why: "holderNeeded" }), /nothing was changed\.$/);
  assert.match(failureWords(new Error("boom")), /\.$/);
});

test("a device is first called by its browser and its system", () => {
  assert.equal(deviceName(UA.chrome), "Chrome on Windows");
  assert.equal(deviceName(UA.edge), "Edge on Windows");
  assert.equal(deviceName(UA.firefox), "Firefox on Linux");
  assert.equal(deviceName(UA.safariMac), "Safari on Mac");
  assert.equal(deviceName(UA.safariPhone), "Safari on iPhone");
  assert.equal(deviceName(UA.chromePhone), "Chrome on Android");
  assert.equal(deviceName(UA.chromebook), "Chrome on ChromeOS");
});

test("the browser's own brand names it before its line does (the try-out, 2026-12-17)", () => {
  const edge = [{ brand: "Not)A;Brand", version: "8" }, { brand: "Chromium", version: "159" }, { brand: "Microsoft Edge", version: "159" }];
  // The Edge that joined as “Chrome on Windows”: a line with no “Edg/”, and its brand all along.
  assert.equal(deviceName(UA.chrome, edge), "Edge on Windows");
  assert.equal(deviceName(UA.chrome, [{ brand: "Chromium", version: "159" }, { brand: "Google Chrome", version: "159" }]), "Chrome on Windows");
  assert.equal(deviceName(UA.chrome, [{ brand: "Opera", version: "115" }, { brand: "Chromium", version: "130" }]), "Opera on Windows");
  // A brand this list doesn't know (Brave, say), or none at all, leaves it to the line.
  assert.equal(deviceName(UA.chrome, [{ brand: "Brave", version: "131" }, { brand: "Chromium", version: "131" }]), "Chrome on Windows");
  assert.equal(deviceName(UA.edge, []), "Edge on Windows");
  assert.equal(deviceName(UA.firefox, undefined), "Firefox on Linux");
  assert.equal(deviceName(UA.headless, [{ brand: "HeadlessChrome" }]), "A browser on Windows");
  assert.equal(deviceName(UA.chromebook, "Microsoft Edge"), "Chrome on ChromeOS", "brands that aren't a list are ignored");
});

test("a browser the list doesn't know is never called Safari for ending its line “Safari/”", () => {
  // Seen 2026-11-25: headless Chrome read as “Safari on Windows.”
  assert.equal(deviceName(UA.headless), "A browser on Windows");
  assert.equal(deviceName(""), "A web browser");
  assert.equal(deviceName(undefined), "A web browser");
});

test("a typed name is trimmed and cut to what a card keeps", () => {
  assert.equal(cleanName("  Desk   computer \n"), "Desk computer");
  assert.equal(cleanName("   "), null);
  assert.equal(cleanName(null), null);
  assert.equal(cleanName("x".repeat(200)).length, NAME_MAX);
});

test("a name cut at the limit never keeps half of an emoji, which no card may carry", () => {
  // 59 units, then a two-unit emoji: the cut falls inside it.
  assert.equal(cleanName(`${"x".repeat(NAME_MAX - 1)}🙂 more`), "x".repeat(NAME_MAX - 1));
  assert.equal(cleanName(`${"x".repeat(NAME_MAX - 2)}🙂 more`), `${"x".repeat(NAME_MAX - 2)}🙂`);
  // One pasted on its own goes too.
  assert.equal(cleanName("Pixel \ud800 phone"), "Pixel phone");
  assert.equal(cleanName("\udc00"), null);
});

test("the switch reads “preview,” “local,” and “off,” and nothing else", () => {
  assert.equal(SWITCH_KEY, "lit-desk-account");
  assert.deepEqual([...SWITCH_VALUES], ["preview", "local"]);
  assert.equal(readSwitchParam("?account=preview"), "preview");
  assert.equal(readSwitchParam("?x=1&account=local"), "local");
  assert.equal(readSwitchParam("?account=off"), "off");
  assert.equal(readSwitchParam("?account=yes"), null);
  assert.equal(readSwitchParam(""), null);
  assert.equal(readSwitchParam(undefined), null);
});

// Accounts are open wherever a notebook service accepts the page (the private beta's decision
// 2, BVJ 2026-12-18): litbible.net and the beta address sign in to production, a page served
// from this computer keeps the switch for development, a branch's preview shows the pages' look
// (BVJ, the same day), and anywhere else is closed. The gate
// (src/scripts/account-gate.js) repeats the rule, since shared reader code can't import this
// module, so the two are held to one table here.
test("which service a page signs in to, by its address: the words module and the gate agree", async () => {
  const { readSwitch } = await import("../src/scripts/account-gate.js");
  const pages = [
    ["https://litbible.net/account/", null, "production"],
    ["https://beta2027.litbible.net/account/", null, "production"],
    ["https://beta2027.litbible.net/account/", "preview", "production"],
    ["https://claude-featherboa-build.litbible.pages.dev/account/", null, null],
    ["https://claude-featherboa-build.litbible.pages.dev/account/", "preview", "look"],
    ["https://9c3e97d1.litbible.pages.dev/account/", "preview", "look"],
    ["https://claude-featherboa-build.litbible.pages.dev/account/", "local", null],
    ["https://litbible.pages.dev/account/", "preview", null],
    ["https://xlitbible.pages.dev/account/", "preview", null],
    ["https://www.litbible.net/account/", null, null],
    ["https://beta.litbible.net/account/", null, null],
    ["http://localhost:4321/account/", null, null],
    ["http://localhost:4321/account/", "preview", "preview"],
    ["http://127.0.0.1:4321/account/", "local", "local"],
    ["http://[::1]:4321/account/", "preview", "preview"],
    ["http://localhost:4321/account/", "yes", null],
    ["not an address", "preview", null],
  ];
  for (const [href, stored, want] of pages) {
    assert.equal(pageService(href, stored), want, `the words module: ${href} ${stored}`);
    const store = new Map(stored === null ? [] : [[SWITCH_KEY, stored]]);
    const win = {
      location: { href },
      localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) },
      history: { state: null, replaceState: () => {} },
    };
    assert.equal(readSwitch(win), want, `the gate: ${href} ${stored}`);
  }
});

test("the gate stores ?account= only on this computer's pages and a preview's, takes it out of any address, and removes the old key elsewhere", async () => {
  const { readSwitch } = await import("../src/scripts/account-gate.js");
  const visit = (href, stored = {}) => {
    const store = new Map(Object.entries(stored));
    const replaced = [];
    const win = {
      location: { href },
      localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) },
      history: { state: null, replaceState: (_s, _t, url) => replaced.push(url) },
    };
    return { open: readSwitch(win), stored: Object.fromEntries(store), replaced };
  };
  assert.deepEqual(visit("http://localhost:4321/account/?account=local&x=1"), { open: "local", stored: { [SWITCH_KEY]: "local" }, replaced: ["/account/?x=1"] });
  assert.deepEqual(visit("http://localhost:4321/account/?account=off", { [SWITCH_KEY]: "preview" }), { open: null, stored: {}, replaced: ["/account/"] });
  assert.deepEqual(visit("https://litbible.net/account/?account=preview", { [SWITCH_KEY]: "preview" }), { open: "production", stored: {}, replaced: ["/account/"] });
  assert.deepEqual(visit("https://beta2027.litbible.net/delete-account/", { [SWITCH_KEY]: "local" }), { open: "production", stored: {}, replaced: [] });
  assert.deepEqual(visit("https://claude-featherboa-build.litbible.pages.dev/account/?account=preview"), { open: "look", stored: { [SWITCH_KEY]: "preview" }, replaced: ["/account/"] });
  assert.deepEqual(visit("https://claude-featherboa-build.litbible.pages.dev/account/?account=local"), { open: null, stored: {}, replaced: ["/account/"] });
  assert.deepEqual(visit("https://claude-featherboa-build.litbible.pages.dev/account/", { [SWITCH_KEY]: "local" }), { open: null, stored: {}, replaced: [] });
  assert.deepEqual(visit("https://litbible.pages.dev/account/?account=preview"), { open: null, stored: {}, replaced: ["/account/"] });
});

test("AC9-3: the sign-out sentence adds how to come back only where the key does not follow the account", () => {
  const add = "To sync here again, you’ll need your recovery code or approval from another of your devices.";
  assert.equal(signOutAsk("account"), WORDS.signOutLinked);
  assert.equal(signOutAsk(null), WORDS.signOutLinked);
  assert.equal(signOutAsk("device"), WORDS.signOutLinked + " " + add);
  assert.equal(WORDS.signOutLinked, "Signing out stops syncing here and takes this browser off your Notebook’s devices. Your Notebook stays in this browser.");
});

test("AC9-2: Rename says its result, the period inside the closing curly quote", () => {
  assert.equal(renamedWords("Study laptop"), "Renamed to “Study laptop.”");
});

test("CP9-1: no sentence here calls the place the notebook is kept “this computer”", () => {
  for (const text of everySentence()) assert.doesNotMatch(text, /this computer|your computer/i, text);
});

test("a device that joined is announced with how, and an approval given here says “this browser”", () => {
  const item = { what: "device", name: "Chrome on Windows", how: "approval", by: "d1", byName: "Chrome on Windows", added: "2026-11-25T10:00:00Z" };
  assert.equal(newsWords(item, "en-US"), "“Chrome on Windows” joined your Notebook on November 25, 2026, approved from “Chrome on Windows.”");
  // Two computers often share a first name, so the one that approved names itself.
  assert.equal(newsWords(item, "en-US", { own: "d1" }), "“Chrome on Windows” joined your Notebook on November 25, 2026, approved from this browser.");
  assert.equal(newsWords({ ...item, byName: null }, "en-US", { own: "d2" }), "“Chrome on Windows” joined your Notebook on November 25, 2026, approved from another device.");
  assert.equal(newsWords({ ...item, how: "recovery" }, "en-US"), "“Chrome on Windows” joined your Notebook on November 25, 2026, with your recovery code.");
  assert.equal(newsWords({ ...item, name: null, how: "passkey" }, "en-US"), "A device joined your Notebook on November 25, 2026, with your passkey.");
});

test("SEC9-1: the approval question says when and how the request was made, and to approve only a device in hand", () => {
  const asked = (created, through) => ({ created, through, time: "2026-11-26T10:00:30Z" });
  assert.equal(askedWords(asked("2026-11-26T10:00:00Z", "passkey")), "Asked just now, signed in with a passkey.");
  assert.equal(askedWords(asked("2026-11-26T09:59:00Z", "apple")), "Asked 1 minute ago, signed in with Apple.");
  assert.equal(askedWords(asked("2026-11-26T09:52:00Z", "preview")), "Asked 8 minutes ago, signed in with the preview’s sign-in.");
  // The session that asked has ended, or a way the words don't know: when alone.
  assert.equal(askedWords(asked("2026-11-26T09:52:00Z", null)), "Asked 8 minutes ago.");
  assert.equal(askedWords(asked("2026-11-26T09:52:00Z", "other")), "Asked 8 minutes ago.");
  // A clock running ahead of the service's never says “in the future.”
  assert.equal(askedWords(asked("2026-11-26T10:05:00Z", "passkey")), "Asked just now, signed in with a passkey.");
  // An answer without the times (an older service) says nothing of them.
  assert.equal(askedWords({ through: "passkey" }), "");
  assert.equal(askedWords(undefined), "");

  const found = { request: { model: "Safari on Mac", platform: "web" }, asked: asked("2026-11-26T10:00:00Z", "passkey") };
  assert.equal(addQuestion(found), `${addAsk("Safari on Mac", "web")} Asked just now, signed in with a passkey. ${WORDS.addDeviceHolding}`);
  assert.equal(addQuestion(found, { shown: true }), `${addAsk("Safari on Mac", "web")} Asked just now, signed in with a passkey. ${WORDS.addDeviceHoldingShown}`);
  assert.equal(addQuestion({ request: found.request }), `${addAsk("Safari on Mac", "web")} ${WORDS.addDeviceHolding}`);
});

test("a request that waits says who asked and when it takes effect", () => {
  assert.equal(waitingWords({ what: "delete", mine: true, due: "2026-12-02T10:00:00Z" }, "en-US"), "You asked to delete your account. It takes effect on December 2, 2026.");
  assert.match(waitingWords({ what: "replace", mine: false, due: null }, "en-US"), /^Someone signed in to your account asked to replace your account’s Notebook\.$/);
  assert.equal(waitingWords(null, "en-US"), null);
  assert.equal(waitingWords({ what: "something" }, "en-US"), null);
});

test("a notice on a reading page writes the day its own way, and the rest of the sentence is the account page's", () => {
  const item = { what: "device", name: "Chrome on a Mac", how: "recovery", by: null, byName: null, added: "2026-11-25T18:00:00Z" };
  const day = (iso) => `the day of ${iso.slice(0, 10)}`;
  assert.equal(newsWords(item, "en-US", { day }), "“Chrome on a Mac” joined your Notebook on the day of 2026-11-25, with your recovery code.");
  assert.equal(newsWords({ what: "holder", kind: "passkey", byName: null, added: "2026-11-25T18:00:00Z" }, "en-US", { day }), "A passkey that carries the key was added to your Notebook on the day of 2026-11-25.");
  assert.equal(newsWords(item, "en-US"), "“Chrome on a Mac” joined your Notebook on November 25, 2026, with your recovery code.", "the account page's own day is unchanged");
});

test("the question before a browser's own notebook is linked counts what is there, in a reader's words (BVJ, 2026-12-18)", () => {
  assert.equal(alreadyAsk({ note: 1 }), "This browser already has 1 note. Is it yours?");
  assert.equal(alreadyAsk({ note: 2, label: 4 }), "This browser already has 2 notes. Are they yours?", "a label isn't named");
  assert.equal(alreadyAsk({ highlight: 1, note: 1 }), "This browser already has 1 note and 1 highlight. Are they yours?");
  assert.equal(alreadyAsk({ note: 12, highlight: 5, bookmark: 2 }), "This browser already has 12 notes, 5 highlights, and 2 bookmarks. Are they yours?");
  assert.equal(alreadyAsk({ sheet: 1, footnotePin: 3, collection: 2 }), "This browser already has 3 saved footnotes, 1 sheet, and 2 collections. Are they yours?");
  assert.deepEqual(HELD_KINDS, ["note", "highlight", "bookmark", "savedPassage", "footnotePin", "sheet", "collection"]);
});

test("signing out says what it does with the notebook, by where the key lives and what has reached the account", () => {
  assert.equal(signOutRemovesAsk("account"), WORDS.signOutRemoves);
  assert.equal(signOutRemovesAsk(null), WORDS.signOutRemoves);
  assert.equal(signOutRemovesAsk("spare"), `${WORDS.signOutRemoves} ${WORDS.signOutNewDays}`);
  assert.equal(signOutRemovesAsk("device"), WORDS.signOutRemovesDevice);
  assert.equal(signOutUnsentAsk(1), "1 change made here hasn’t reached your account yet. To sign out without losing it, keep your notebook in this browser, or back it up first.");
  assert.equal(signOutUnsentAsk(3), "3 changes made here haven’t reached your account yet. To sign out without losing them, keep your notebook in this browser, or back it up first.");
  assert.equal(signOutUnsentAsk(0), WORDS.signOutUnsynced);
});
