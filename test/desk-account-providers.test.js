// test/desk-account-providers.test.js
//
// The website's half of Sign in with Apple and with Google (the plan's step
// 4h; src/lib/desk-account-providers.mjs). Both are ON since 2026-12-18: the
// first tests hold the website's two client ids to the ones the service
// accepts, and a page with none to offering neither. The rest drive the
// real page with made-up ids against the service's own code, with both
// providers stood in for (test/helpers/fake-providers.mjs). What these
// tests prove is the page's side and that the two halves fit each other;
// a try against the real providers is a real browser's (STUDY-DESK.md,
// "Before accounts open," "Apple and Google," step 5).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import "./helpers/browser-env.mjs";

const { browser, openPage, saveCode, synced, until, world } = await import("./helpers/account-page.mjs");
const { fakeProviders, APPLE_WEB_CLIENT, GOOGLE_WEB_CLIENT } = await import("./helpers/fake-providers.mjs");
const M = await import("../src/lib/desk-account-words.mjs");
const { WORDS } = M;
const { openSyncDb } = await import("../src/scripts/desk/sync/sync-db.js");
const P = await import("../src/lib/desk-account-providers.mjs");

/** What a browser's sync storage holds under `key`. */
async function kept(b, key) {
  const db = await openSyncDb({ idb: b.idb });
  try {
    return await db.get(key);
  } finally {
    db.close();
  }
}

/* ── The website's ids ──────────────────────────────────────────────────── */

test("the website's client ids are the ones both of the service's environments accept", () => {
  const config = readFileSync(new URL("../workers/notebook-service/wrangler.jsonc", import.meta.url), "utf8");
  for (const [provider, name] of [["apple", "APPLE_CLIENT_IDS"], ["google", "GOOGLE_CLIENT_IDS"]]) {
    const lists = [...config.matchAll(new RegExp(`"${name}":\\s*"([^"]*)"`, "g"))].map((m) => m[1].split(",").map((id) => id.trim()));
    assert.equal(lists.length, 2, `${name} in the preview and in production`);
    for (const list of lists) assert.ok(list.includes(P.PROVIDER_CLIENTS[provider]), `${provider}'s web client among ${name}`);
  }
  assert.equal(P.PROVIDER_CLIENTS.apple, "com.litbible.web", "Apple's Services ID");
  assert.match(P.PROVIDER_CLIENTS.google, /^\d+-[0-9a-z]+\.apps\.googleusercontent\.com$/, "Google's web client");
  assert.deepEqual(P.offered(["passkey", "apple", "google"]), ["apple", "google"]);
  assert.deepEqual(P.offered(["passkey"]), [], "a client id is not enough: the service must list it too");
});

test("with no client id the page offers neither, and asks the service nothing more than before", async () => {
  const idp = await fakeProviders();
  try {
    const w = world(idp.env); // on at the service
    const page = await openPage(browser(w), { env: { providerClients: { apple: null, google: null } } });
    await page.shows(WORDS.signInPasskey);
    await new Promise((r) => setTimeout(r, 20));
    assert.deepEqual(page.labels(), [WORDS.signInPasskey, WORDS.create]);
    assert.ok(page.root.querySelector(".account__lead")?.textContent === WORDS.createLead, "the line above “Create account” shows with no provider too");
    assert.equal(page.root.querySelector(".account__hint").textContent, WORDS.createNote, "and the note names no provider");
    assert.deepEqual(w.sent.map((r) => r.path), [], "a signed-out page asks nothing until a button is pressed");
  } finally {
    idp.restore();
  }
});

/* ── The pure half ──────────────────────────────────────────────────────── */

test("a provider is offered only when the service lists it and the website has its client id", () => {
  const both = { apple: "a", google: "g" };
  assert.deepEqual(P.offered(["passkey", "google", "apple"], both), ["apple", "google"], "in the page's order");
  assert.deepEqual(P.offered(["passkey", "google"], both), ["google"]);
  assert.deepEqual(P.offered(["passkey", "apple", "google"], { apple: null, google: "g" }), ["google"]);
  assert.deepEqual(P.offered(["passkey", "apple"], { apple: "", google: "g" }), []);
  assert.deepEqual(P.offered(null, both), []);
  assert.equal(P.anyClient({ apple: null, google: "g" }), true);
});

test("a reader comes back to the page they left, and only an account page is such a page", () => {
  assert.equal(P.returnAddress({ origin: "https://litbible.net", pathname: "/account/" }), "https://litbible.net/account/");
  assert.equal(P.returnAddress({ origin: "https://litbible.net", pathname: "/delete-account/" }), "https://litbible.net/delete-account/");
  assert.equal(P.returnAddress({ origin: "https://beta2027.litbible.net", pathname: "/account/" }), "https://beta2027.litbible.net/account/", "the beta's own address");
  assert.equal(P.returnAddress({ origin: "http://localhost:4321", pathname: "/delete-account/" }), "http://localhost:4321/delete-account/", "the dev server's");
  assert.equal(P.returnAddress({ origin: "https://litbible.net", pathname: "/account/connect/" }), null);
  assert.equal(P.returnAddress({ origin: "https://litbible.net", pathname: "/john-3/" }), null);
});

test("each provider's address carries the client, the way back, the challenge as the nonce, and the state, and asks for no name or email", () => {
  const sent = { client: "the.client", redirect: "https://litbible.net/account/", challenge: "c".repeat(43), state: "s".repeat(32) };
  const google = new URL(P.authorizeAddress("google", sent));
  assert.equal(google.origin + google.pathname, "https://accounts.google.com/o/oauth2/v2/auth");
  assert.deepEqual(Object.fromEntries(google.searchParams), {
    client_id: "the.client", redirect_uri: sent.redirect, response_type: "id_token", scope: "openid", nonce: sent.challenge, state: sent.state,
  });
  const appleText = P.authorizeAddress("apple", sent);
  const apple = new URL(appleText);
  assert.equal(apple.origin + apple.pathname, "https://appleid.apple.com/auth/authorize");
  assert.deepEqual(Object.fromEntries(apple.searchParams), {
    client_id: "the.client", redirect_uri: sent.redirect, response_type: "code id_token", response_mode: "fragment", nonce: sent.challenge, state: sent.state,
  });
  assert.match(appleText, /response_type=code%20id_token/, "a space is %20");
  assert.equal(apple.searchParams.has("scope"), false, "Apple answers after the # only when no scope is asked for");
  assert.equal(P.authorizeAddress("github", sent), null);
  assert.equal(P.authorizeAddress("google", { ...sent, client: null }), null);
});

test("only a provider's answer is read from the address", () => {
  assert.deepEqual(P.readReturn("#state=abc&id_token=t.o.k"), { state: "abc", idToken: "t.o.k", code: null, error: null });
  assert.deepEqual(P.readReturn("#code=c1&id_token=t.o.k&state=abc"), { state: "abc", idToken: "t.o.k", code: "c1", error: null });
  assert.deepEqual(P.readReturn("#error=access_denied&state=abc"), { state: "abc", idToken: null, code: null, error: "access_denied" });
  for (const other of ["", "#", "#sign-out", "#a=ABCD1234EFGH5678", "#state=abc", "#id_token=t.o.k", "#realstate=abc&id_token=t"]) assert.equal(P.readReturn(other), null, other);
});

test("an answer is taken only for what this browser kept: the same state, the same service, in time", () => {
  const at = 1_000_000;
  const keptOne = { v: 1, provider: "google", purpose: "signIn", challenge: "c", state: "s".repeat(32), redirect: "r", service: "https://svc", at };
  const back = { state: "s".repeat(32), idToken: "t" };
  const ok = (b, k, now = at + 1000) => P.answersKept(b, k, { service: "https://svc", now });
  assert.equal(ok(back, keptOne), true);
  assert.equal(ok({ ...back, state: "x".repeat(32) }, keptOne), false, "another state");
  assert.equal(ok(back, null), false, "nothing kept: a link someone else made");
  assert.equal(ok(back, { ...keptOne, service: "https://other" }), false);
  assert.equal(ok(back, { ...keptOne, provider: "github" }), false);
  assert.equal(ok(back, { ...keptOne, state: "short" }), false);
  assert.equal(ok({ ...back, state: "short" }, { ...keptOne, state: "short" }), false);
  assert.equal(ok(back, keptOne, at + P.RETURN_MS + 1), false, "too late");
  assert.equal(ok(back, keptOne, at - 1), false, "a clock that went back");
});

test("a note kept for an answer lapses with its five minutes, or when it isn't the page's", () => {
  const at = 1_000_000;
  const keptOne = { v: 1, provider: "apple", purpose: "signIn", challenge: "c", state: "s".repeat(32), redirect: "r", service: "https://svc", at };
  assert.equal(P.keptLapsed(undefined, at), false, "nothing kept, nothing to drop");
  assert.equal(P.keptLapsed(null, at), false);
  assert.equal(P.keptLapsed(keptOne, at + P.RETURN_MS), false, "still in time: another tab may be mid-sign-in");
  assert.equal(P.keptLapsed(keptOne, at + P.RETURN_MS + 1), true, "past its five minutes");
  assert.equal(P.keptLapsed(keptOne, at - 1), true, "dated ahead of a clock that went back");
  assert.equal(P.keptLapsed({ ...keptOne, v: 2 }, at), true, "not the page's shape");
  assert.equal(P.keptLapsed({ ...keptOne, at: "now" }, at), true);
  assert.equal(P.keptLapsed("a string", at), true);
});

/* ── The page, with both on ─────────────────────────────────────────────── */

/** A world with both providers on, and what a page in it is handed. */
async function on() {
  const idp = await fakeProviders();
  const w = world(idp.env);
  const went = [];
  return { idp, w, went, env: { providerClients: idp.clients, go: (href) => went.push(href) } };
}

test("Sign in with Google: the page leaves with the service's challenge, and comes back signed in to a new account", async () => {
  const { idp, w, went, env } = await on();
  try {
    const b = browser(w);
    let page = await openPage(b, { env });
    await until(() => page.button(WORDS.signInGoogle), "the providers' buttons");
    assert.deepEqual(page.labels(), [WORDS.signInApple, WORDS.signInGoogle, WORDS.signInPasskey, WORDS.create], "Apple and Google first, the passkey a third (AC-06)");
    assert.equal(page.root.querySelector(".kit-btn--filled"), null, "no filled button among them (AC-07)");
    assert.equal(page.button(WORDS.signInPasskey).classList.contains("kit-btn--tinted"), true, "the passkey's is the quieter, tinted");
    assert.ok(page.root.querySelector(".account__agree"), "the sentence above the buttons is there with them");

    await page.press(WORDS.signInGoogle);
    assert.equal(went.length, 1);
    const asked = new URL(went[0]).searchParams;
    assert.equal(asked.get("client_id"), GOOGLE_WEB_CLIENT);
    assert.equal(asked.get("redirect_uri"), "https://litbible.net/account/");
    const held = await kept(b, "provider");
    assert.equal(held.provider, "google");
    assert.equal(held.purpose, "signIn");
    assert.equal(asked.get("nonce"), held.challenge, "the token's nonce will be the service's challenge");
    assert.match(asked.get("state"), /^[0-9a-f]{32}$/);
    assert.equal(asked.get("state"), held.state);

    // Google sends the reader back with the token after the #.
    page = await openPage(b, { env, hash: await idp.answer(went[0]) });
    await page.shows(WORDS.setupTitle);
    assert.equal(window.location.hash, "", "the token is taken out of the address");
    assert.equal(await kept(b, "provider"), undefined, "what was kept is used once");
    assert.deepEqual(page.ctx.S.account.ways.map((way) => way.kind), ["google"]);
    assert.equal(page.root.querySelector("#account-key-account").disabled, true, "no passkey, so the key can't follow the account");

    // Setting up from here is the ordinary setup: this device only, and a recovery code.
    await page.press(WORDS.setupContinue);
    await page.shows(WORDS.codeTitle);
    await saveCode(page);
    await page.shows(WORDS.homeTitle);
    await synced(page);
    assert.deepEqual(w.service.failures, []);
  } finally {
    idp.restore();
  }
});

test("each button is drawn by its company's rules: Apple's logo beside the page's words, Google's own picture of its G and words", async () => {
  const { idp, w, env } = await on();
  try {
    const page = await openPage(browser(w), { env });
    await until(() => page.button(WORDS.signInGoogle), "the providers' buttons");
    const list = page.root.querySelector(".account__ways-in");
    assert.ok(list, "the ways in are one column, which kit.css's sizes measure");
    assert.deepEqual([...list.children].map((b) => b.dataset.provider ?? b.textContent), ["apple", "google", WORDS.signInPasskey], "Apple and Google, then the passkey, at one width (BVJ, layout B)");
    const create = page.button(WORDS.create);
    assert.equal(list.contains(create), false, "“Create account” is under the column, not one of the ways in");
    const line = list.nextElementSibling;
    assert.equal(line, create.parentElement, "right after the column, one line holds “Create account”");
    assert.equal(line.querySelector(".account__lead").textContent, WORDS.createLead, "after “Don’t have an account?” (BVJ, 2026-12-18)");
    assert.equal(line.lastElementChild, create, "the question first, then the button");
    assert.equal(create.classList.contains("kit-btn--tinted"), true, "a tinted button, which reads as one (BVJ, 2026-12-19: plain was too easy to miss)");
    const note = page.root.querySelector(".account__hint");
    assert.equal(note.textContent, WORDS.createNoteWays, "which says Apple and Google make an account themselves");
    assert.match(note.textContent, /Apple or Google makes an account the first time/);
    for (const b of [...list.children].filter((b) => b.dataset.provider)) {
      assert.equal(b.classList.contains("kit-btn"), true);
      assert.equal(b.classList.contains("kit-btn--provider"), true, "the kit's provider level, not one of the site's own");
      assert.equal(b.type, "button");
    }
    const apple = page.button(WORDS.signInApple);
    const logo = apple.querySelector("svg.kit-provider__apple");
    assert.ok(logo, "Apple's logo, drawn inline in the words' color");
    assert.equal(logo.getAttribute("aria-hidden"), "true");
    assert.equal(logo.getAttribute("viewBox"), "0 0 42.062 44", "Apple's file, widened to Google's gap");
    assert.equal(logo.querySelector("path").getAttribute("fill"), "currentColor");
    assert.equal(apple.querySelector(".kit-provider__words").classList.contains("sr-only"), false, "Apple's words are the page's, drawn");
    const google = page.button(WORDS.signInGoogle);
    const picture = google.querySelector("img.kit-provider__google");
    assert.equal(picture.getAttribute("src"), "/images/google-sign-in.svg");
    assert.equal(picture.getAttribute("alt"), "", "the words beside it name the button");
    const words = google.querySelector(".kit-provider__words");
    assert.equal(words.textContent, WORDS.signInGoogle);
    assert.equal(words.classList.contains("kit-provider__heard"), true, "heard, while the picture draws them in Google's lettering");
    // A face the reader chose in the Display tray reaches Google's words: the picture is cut to its G
    // and gap, and the words are drawn. happy-dom draws no cascade, so the rules themselves are read.
    const kit = readFileSync(new URL("../src/styles/kit.css", import.meta.url), "utf8");
    const rule = (selector) => {
      const at = kit.indexOf(`\n${selector} {`);
      return at < 0 ? "" : kit.slice(at, kit.indexOf("}", at));
    };
    assert.match(rule("html[data-font] .kit-provider__google"), /object-fit: cover;[\s\S]*object-position: 0 50%;/, "cut to its G");
    assert.match(rule("html[data-font] .kit-provider__google"), /inline-size: 2\.7643em;/, "the G and its gap, 38.70 of the picture's 14 to the em");
    assert.match(rule("html[data-font] .kit-provider__heard"), /position: static;[\s\S]*clip-path: none;/, "the words drawn in the reader's face");
    assert.equal(readFileSync(new URL("../public/images/google-sign-in.svg", import.meta.url), "utf8").includes('viewBox="3.710 10 163.080 20"'), true, "the picture is cut to the room ui.js and kit.css expect");
  } finally {
    idp.restore();
  }
});

test("a note left by a sign-in abandoned on the provider's page goes on the next visit once its five minutes are past", async () => {
  const { idp, w, env } = await on();
  try {
    const b = browser(w);
    const note = (at) => ({ v: 1, provider: "apple", purpose: "signIn", challenge: "c", state: "s".repeat(32), redirect: "https://litbible.net/account/", service: "https://svc", at });
    const write = async (value) => {
      const db = await openSyncDb({ idb: b.idb });
      try {
        await db.set({ provider: value });
      } finally {
        db.close();
      }
    };
    await write(note(Date.now() - 60 * 1000));
    let page = await openPage(b, { env });
    await until(() => page.button(WORDS.signInApple), "the providers' buttons");
    assert.ok(await kept(b, "provider"), "a note still in time stays: another tab may be mid-sign-in");
    await write(note(Date.now() - P.RETURN_MS - 1000));
    page = await openPage(b, { env });
    await until(() => page.button(WORDS.signInApple), "the providers' buttons");
    assert.equal(await kept(b, "provider"), undefined, "past its five minutes, it goes");
  } finally {
    idp.restore();
  }
});

test("Sign in with Apple sends the code and the way back with the token, and the same Apple account signs in to the same account again", async () => {
  const { idp, w, went, env } = await on();
  try {
    const b = browser(w);
    let page = await openPage(b, { env });
    await until(() => page.button(WORDS.signInApple), "the providers' buttons");
    await page.press(WORDS.signInApple);
    assert.equal(new URL(went[0]).searchParams.get("client_id"), APPLE_WEB_CLIENT);
    page = await openPage(b, { env, hash: await idp.answer(went[0], { subject: "apple-reader" }) });
    await page.shows(WORDS.setupTitle);
    const first = page.ctx.S.account.ways[0].id;
    assert.ok(first);
    const sent = w.sent.find((r) => r.path === "/sign-in/apple").body;
    assert.deepEqual(Object.keys(sent).sort(), ["challenge", "code", "idToken", "redirect"]);
    assert.equal(sent.redirect, "https://litbible.net/account/");
    const traded = idp.calls.find((c) => c.url === "https://appleid.apple.com/auth/token");
    assert.equal(traded.form.code, "code-apple-reader");
    assert.equal(traded.form.redirect_uri, "https://litbible.net/account/", "Apple is given the same way back the page used");

    // Another browser, the same Apple account.
    const other = browser(w);
    let again = await openPage(other, { env });
    await until(() => again.button(WORDS.signInApple), "the providers' buttons");
    await again.press(WORDS.signInApple);
    again = await openPage(other, { env, hash: await idp.answer(went[1], { subject: "apple-reader" }) });
    await again.shows(WORDS.setupTitle);
    assert.equal(again.ctx.S.account.ways[0].id, first, "the same account, by its one way in");
    assert.deepEqual(w.service.failures, []);
  } finally {
    idp.restore();
  }
});

test("an answer this browser didn't ask for is refused before anything is sent, and a closed sign-in says so", async () => {
  const { idp, w, went, env } = await on();
  try {
    // A link someone else made, with a real token in it: this browser kept nothing for it.
    const maker = browser(w);
    const theirs = await openPage(maker, { env });
    await until(() => theirs.button(WORDS.signInGoogle), "the providers' buttons");
    await theirs.press(WORDS.signInGoogle);
    const link = await idp.answer(went[0], { subject: "someone-else" });

    const victim = browser(w);
    const before = w.sent.length;
    const page = await openPage(victim, { env, hash: link });
    await page.shows(WORDS.providerStale);
    assert.equal(window.location.hash, "");
    assert.equal(w.sent.slice(before).some((r) => r.path.startsWith("/sign-in/google")), false, "the token was never sent");
    assert.equal(page.ctx.S.session, null);

    // The reader closes the provider's page: it answers with an error and the same state.
    const b = browser(w);
    let mine = await openPage(b, { env });
    await until(() => mine.button(WORDS.signInGoogle), "the providers' buttons");
    await mine.press(WORDS.signInGoogle);
    mine = await openPage(b, { env, hash: await idp.answer(went[1], { cancel: true }) });
    await mine.shows(WORDS.providerCanceled);
    assert.equal(await kept(b, "provider"), undefined);
    assert.ok(mine.button(WORDS.signInPasskey), "and the ways to sign in are offered again");
  } finally {
    idp.restore();
  }
});

test("a token the service refuses says so, and nothing is signed in", async () => {
  const { idp, w, went, env } = await on();
  try {
    const b = browser(w);
    let page = await openPage(b, { env });
    await until(() => page.button(WORDS.signInGoogle), "the providers' buttons");
    await page.press(WORDS.signInGoogle);
    // The right state, and a token made for another challenge.
    const real = new URL(went[0]);
    real.searchParams.set("nonce", "A".repeat(43));
    page = await openPage(b, { env, hash: await idp.answer(real.href) });
    await until(() => page.alert() !== "", "the refusal to be said");
    assert.equal(page.alert(), "That sign-in wasn’t accepted, so nothing was changed. Try again.");
    assert.equal(page.ctx.S.session, null);
    await until(() => page.button(WORDS.signInPasskey), "the sign-in screen's buttons");
  } finally {
    idp.restore();
  }
});

test("a signed-in reader adds Google as another way in from the account's home", async () => {
  const { idp, w, went, env } = await on();
  try {
    const b = browser(w);
    let page = await openPage(b, { env });
    await until(() => page.button(WORDS.create), "the sign-in screen's buttons");
    await page.press(WORDS.create);
    await page.shows(WORDS.setupTitle);
    page.root.querySelector("#account-key-device").checked = true;
    await page.press(WORDS.setupContinue);
    await page.shows(WORDS.codeTitle);
    await saveCode(page);
    await page.shows(WORDS.homeTitle);
    await synced(page);
    await until(() => page.button(WORDS.wayAddGoogle), "“Add Sign in with Google”");
    assert.ok(page.button(WORDS.wayAddApple));

    await page.press(WORDS.wayAddGoogle);
    assert.equal((await kept(b, "provider")).purpose, "way");
    page = await openPage(b, { env, hash: await idp.answer(went[0], { subject: "google-reader" }) });
    await page.shows(WORDS.homeTitle);
    await synced(page);
    await page.shows(WORDS.wayAdded);
    await until(() => [...page.root.querySelectorAll(".account__item-name")].some((el) => el.textContent === "Google"), "Google among the ways to sign in");
    assert.deepEqual(page.ctx.S.account.ways.map((way) => way.kind).sort(), ["google", "passkey"]);
    await until(() => page.button(WORDS.wayAddApple), "Apple still offered");
    assert.equal(page.button(WORDS.wayAddGoogle), null, "an account has each provider once");
    assert.deepEqual(w.service.failures, []);
  } finally {
    idp.restore();
  }
});

test("the box on /delete-account/ offers the providers too, for an account whose only way in is one of them", async () => {
  const { idp, w, went, env } = await on();
  try {
    // An account made with Google and nothing else (as an app might make one).
    const first = browser(w, { desk: false });
    let page = await openPage(first, { env });
    await until(() => page.button(WORDS.signInGoogle), "the providers' buttons");
    await page.press(WORDS.signInGoogle);
    page = await openPage(first, { env, hash: await idp.answer(went[0], { subject: "only-google" }) });
    await page.shows(WORDS.signOut);

    // On another device, the delete page signs in with Google and deletes.
    const phone = browser(w, { desk: false });
    let box = await openPage(phone, { kind: "delete", env });
    await until(() => box.button(WORDS.signInGoogle), "the providers' buttons on the delete page");
    await box.press(WORDS.signInGoogle);
    assert.equal(new URL(went[1]).searchParams.get("redirect_uri"), "https://litbible.net/delete-account/");
    box = await openPage(phone, { kind: "delete", env, hash: await idp.answer(went[1], { subject: "only-google" }) });
    await box.shows(WORDS.deleteOpen);
    await box.press(WORDS.deleteOpen);
    await box.press(WORDS.deleteNow);
    await box.shows(WORDS.deletedNow);
    assert.deepEqual(w.service.failures, []);
  } finally {
    idp.restore();
  }
});

/* ── "I already have an account" (BVJ, 2026-12-19) ──────────────────────── */

/** The vectors' service key 1 (workers/notebook-service/.dev.vars.example), for a deployment that keeps a spare key. */
const VECTOR_KEY = {
  SERVICE_KEY_CURRENT: "1",
  SERVICE_KEY_1: "HVVr7GhtQIr6cq0oqduFn9qsprfkoZJWUpGJ74i80Uw",
  SERVICE_KEY_PUBLIC_1: "BLRhtMXAXogqJI3D0g8rNU0Q9vb-cIiP59wOEbN28AtHukUmu41Mx2l3afPpWC0cH5Q49DSEhF36yGnSpLDBwdM",
};

/** Signs `b` in with `provider` as `subject`, from the sign-in screen and back. Returns the page it lands on. */
async function signInWith({ idp, went, env }, b, provider, subject, more = {}) {
  let page = await openPage(b, { env, ...more });
  const label = provider === "apple" ? WORDS.signInApple : WORDS.signInGoogle;
  await until(() => page.button(label), "the providers' buttons");
  await page.press(label);
  page = await openPage(b, { env, ...more, hash: await idp.answer(went.at(-1), { subject }) });
  return page;
}

test("a sign-in with Google that made a new account offers “I already have an account,” which deletes it at once and goes back to sign in", async () => {
  const idp = await fakeProviders();
  const w = world({ ...idp.env, ...VECTOR_KEY });
  const went = [];
  const env = { providerClients: idp.clients, go: (href) => went.push(href) };
  try {
    const b = browser(w);
    let page = await signInWith({ idp, went, env }, b, "google", "google-newcomer");
    await page.shows(WORDS.setupTitle);
    await page.shows(M.madeNewWords("google"));
    const box = page.root.querySelector(".account__made");
    assert.ok(box, "said in its own box");
    assert.equal(page.root.querySelector(".account__title").nextElementSibling, box, "first, under the heading, before setup's own words");
    assert.equal(page.button(WORDS.madeNewYes).classList.contains("kit-btn--tinted"), true, "tinted, so it reads as a button (BVJ, 2026-12-19)");
    assert.ok(page.button(WORDS.setupGo), "setting up is still offered beside it");
    // GET /account names no account id; the way in made with the account has one of its own.
    const first = page.ctx.S.account.ways[0].id;
    assert.ok(first);

    // A reload on setup still offers it: the sign-in's answer is kept with it.
    page = await openPage(b, { env });
    await page.shows(WORDS.setupTitle);
    await page.shows(M.madeNewWords("google"));

    await page.press(WORDS.madeNewYes);
    await page.shows(M.madeNewGoneWords("google"));
    await page.shows(WORDS.signInTitle);
    assert.ok(w.sent.some((r) => r.method === "DELETE" && r.path === "/account"), "the account was deleted");
    assert.equal(await kept(b, "account"), undefined, "the sign-in is forgotten");
    assert.equal(page.ctx.S.account, null);

    // The same Google account signs in to a new account: the first one is gone, not waiting seven days.
    page = await signInWith({ idp, went, env }, b, "google", "google-newcomer");
    await page.shows(WORDS.setupTitle);
    assert.notEqual(page.ctx.S.account.ways[0].id, first, "a new account, with a new way in");
    assert.equal(page.ctx.S.account.waiting ?? null, null);
    assert.deepEqual(w.service.failures, []);
  } finally {
    idp.restore();
  }
});

test("“I already have an account” is offered only where the sign-in made the account, with Apple or Google, and nothing is in it yet", async () => {
  const { idp, w, went, env } = await on();
  try {
    // Apple, on the option's setup (a deployment with no spare key).
    const b = browser(w);
    let page = await signInWith({ idp, went, env }, b, "apple", "apple-reader");
    await page.shows(WORDS.setupTitle);
    await page.shows(M.madeNewWords("apple"));

    // The same Apple account from another browser signs in to the account that is there: nothing to offer.
    const other = browser(w);
    const again = await signInWith({ idp, went, env }, other, "apple", "apple-reader");
    await again.shows(WORDS.setupTitle);
    assert.equal(again.button(WORDS.madeNewYes), null, "a sign-in that made nothing");
    assert.equal(again.root.querySelector(".account__made"), null);

    // Set up from the first browser: once the account has a notebook, it is never offered.
    await page.press(WORDS.setupContinue);
    await page.shows(WORDS.codeTitle);
    await saveCode(page);
    await page.shows(WORDS.homeTitle);
    assert.equal(page.button(WORDS.madeNewYes), null, "not on the home");

    // "Create account" makes an account on purpose, so it is offered nothing.
    const third = browser(w);
    const made = await openPage(third, { env });
    await until(() => made.button(WORDS.create), "the sign-in screen's buttons");
    await made.press(WORDS.create);
    await made.shows(WORDS.setupTitle);
    assert.equal(made.button(WORDS.madeNewYes), null, "not after Create account");
    assert.deepEqual(w.service.failures, []);
  } finally {
    idp.restore();
  }
});

test("a phone that made an account with Google is offered it too, and the box on /delete-account/ is not", async () => {
  const { idp, w, went, env } = await on();
  try {
    const phone = browser(w, { desk: false });
    let page = await signInWith({ idp, went, env }, phone, "google", "phone-reader");
    await page.shows(WORDS.signOut);
    await page.shows(M.madeNewWords("google"));
    await page.press(WORDS.madeNewYes);
    await page.shows(M.madeNewGoneWords("google"));

    const box = await signInWith({ idp, went, env }, browser(w, { desk: false }), "google", "box-reader", { kind: "delete" });
    await box.shows(WORDS.deleteOpen);
    assert.equal(box.button(WORDS.madeNewYes), null, "the box is about deleting already");
    assert.deepEqual(w.service.failures, []);
  } finally {
    idp.restore();
  }
});
