// test/desk-sync-account-notice-spare.test.js
//
// The account's notice on a reading page (src/scripts/desk/sync/
// account-notice.js), where the service keeps a spare key (the spare key's
// step SK4). Whole flows against the notebook service's own code
// (test/helpers/account-page.mjs), with the published test vectors' key 1,
// which protects nothing: another computer signs in and so opens the
// notebook, and the first computer's next chapter says who, when, and how,
// and where to act on it; and a spare key the service can no longer open is
// replaced by the page's own read, with nothing said.
//
// What the notice does with a status handed to it is
// test/desk-sync-account-notice.test.js's.

import { test } from "node:test";
import assert from "node:assert/strict";

import "./helpers/browser-env.mjs";
import { resetDom } from "./helpers/browser-env.mjs";

const { SAFARI_MAC, browser, openPage, synced, until, use, world } = await import("./helpers/account-page.mjs");
const { NEWS_WORDS, REVIEW_WORDS } = await import("../src/lib/desk-sync-status.mjs");
const { WORDS } = await import("../src/lib/desk-account-words.mjs");
const { ACCOUNT_ATTR } = await import("../src/scripts/desk/sync/notice-parts.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { openSyncDb } = await import("../src/scripts/desk/sync/sync-db.js");
const sync = await import("../src/scripts/desk/sync/start.js");
const ref = await import("../src/lib/desk-crypto.mjs");

/** The vectors' service key 1, as a local run of the service is given it (workers/notebook-service/.dev.vars.example). */
const VECTOR_KEY = {
  SERVICE_KEY_CURRENT: "1",
  SERVICE_KEY_1: "HVVr7GhtQIr6cq0oqduFn9qsprfkoZJWUpGJ74i80Uw",
  SERVICE_KEY_PUBLIC_1: "BLRhtMXAXogqJI3D0g8rNU0Q9vb-cIiP59wOEbN28AtHukUmu41Mx2l3afPpWC0cH5Q49DSEhF36yGnSpLDBwdM",
};

const html = () => document.documentElement;
const says = (el) => el.getAttribute("aria-description");
const CTX = () => ({ client: "test-web", contentVersion: "2026.12.14" });
const day = (iso) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" }).format(new Date(iso));

/** A reading page: the header's account button, the Notebook's tab, and its Settings tab. */
function readingPage(path = "/john-3/") {
  resetDom(`https://litbible.net${path}`);
  html().removeAttribute("data-desk-tour");
  document.body.innerHTML = `
    <span data-account-entry data-account-state="in"><button type="button" class="site-header__account-btn" data-account-button>Account</button></span>
    <button type="button" class="desk-tab">Notebook</button>
    <div class="desk-panel__tabs"><button type="button" data-tab="settings">Settings</button></div>`;
  return { account: document.querySelector(".site-header__account-btn"), tab: document.querySelector(".desk-tab") };
}

/** A reader with an account and a notebook set up the default way, on a computer. */
async function setUpDefault(w) {
  const b = browser(w);
  b.went = [];
  Object.assign(b.syncEnv, { go: (href) => b.went.push(href), locale: "en-US" });
  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.setupTitle);
  await page.press(WORDS.setupGo);
  await page.shows(WORDS.homeTitle);
  await synced(page);
  return { b };
}

/** A chapter opened in `b`: the real store and the real connector, started as a reading page starts them. */
async function openChapter(b) {
  await use(b);
  const dom = readingPage();
  b.bar.up = false; // a new page has no bar up
  const before = { bars: b.bar.shown.length, sent: b.w.sent.length };
  const store = await openStore({ ctx: CTX });
  const connector = await sync.startSync({ store });
  await until(() => connector.status().state === "upToDate", `the sync to settle (it is ${connector.status().state})`);
  const since = () => b.w.sent.slice(before.sent);
  return { ...dom, connector, bars: () => b.bar.shown.slice(before.bars), sent: (method, path) => since().filter((s) => s.method === method && s.path === path) };
}

async function kept(b, key) {
  const db = await openSyncDb({ idb: b.idb });
  try {
    return await db.get(key);
  } finally {
    db.close();
  }
}

test("another computer signs in and opens the notebook: the first says who, when, and how on its next page, and where to act on it", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const second = browser(w, { creds: first.b.creds, userAgent: SAFARI_MAC });
  const page2 = await openPage(second);
  await page2.press(WORDS.signInPasskey);
  await page2.shows(WORDS.joined);
  await synced(page2);

  const chapter = await openChapter(first.b);
  await until(() => chapter.bars().length === 1, "the bar on the chapter");
  const said = chapter.bars()[0];
  // The bar keeps a date on one line (a no-break space), so the spaces are read as plain ones here.
  assert.equal(said.message.replace(/\s/g, " "), `“Safari on Mac” opened your Notebook on ${day(new Date().toISOString())}, signed in with a passkey. ${WORDS.handedWhereAway}`);
  assert.deepEqual(said.choices.map((c) => c.label), [REVIEW_WORDS, WORDS.ok]);
  assert.equal(html().getAttribute(ACCOUNT_ATTR), "news");
  assert.equal(says(chapter.account), NEWS_WORDS);
  assert.equal(says(chapter.tab), null);
  const news = await kept(first.b, "news");
  assert.equal(news.unseen.length, 1, "one thing to tell: the hand-over and the join are one");
  assert.match(news.unseen[0], /^[0-9a-f-]{36}$/, "the device's id, and no name");

  // “Review” opens the account's home, which says the same thing in its own words for where to act.
  await said.choices[0].onPress();
  assert.deepEqual(first.b.went, ["/account/"]);
  const home = await openPage(first.b);
  await synced(home);
  await home.shows("“Safari on Mac” opened your Notebook");
  assert.ok(home.has(WORDS.handedWhere));
  await home.press(WORDS.ok);

  const last = await openChapter(first.b);
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(html().hasAttribute(ACCOUNT_ATTR), false);
  assert.equal(last.bars().length, 0, "told once");

  // The computer that signed in was never news to itself.
  const own = await openChapter(second);
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(own.bars().length, 0);
  assert.equal(html().hasAttribute(ACCOUNT_ATTR), false);
});

test("a reading page's read replaces a spare key the service can no longer open, once, and says nothing", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  // The deployment moves to a new service key and no longer holds the old one's secret.
  const next = await ref.generateKeyPair();
  delete w.service.env.SERVICE_KEY_1;
  Object.assign(w.service.env, { SERVICE_KEY_CURRENT: "2", SERVICE_KEY_2: ref.toBase64url(next.d), SERVICE_KEY_PUBLIC_2: ref.toBase64url(next.public) });
  // A read is due: the last one was longer ago than the notice waits between them.
  const db = await openSyncDb({ idb: first.b.idb });
  await db.set({ news: undefined });
  db.close();

  const chapter = await openChapter(first.b);
  await until(() => chapter.sent("POST", "/holders").length === 1, "the spare key to be made again");
  const [made] = chapter.sent("POST", "/holders");
  assert.deepEqual([made.body.holder.kind, made.body.holder.sk], ["service", 2]);
  // The read goes on past the request (the lists read again, then `seen`, then `news` kept), so it is
  // waited for, not timed: under a loaded machine 30 ms was sometimes short of `seen`.
  await until(async () => (await kept(first.b, "seen"))?.includes(made.body.holder.id), "the new holder to be known, so the account's home says nothing of it either");
  await until(async () => typeof (await kept(first.b, "news"))?.at === "number", "the read to be kept");
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(chapter.bars().length, 0, "a spare key in a dead one's place is no change of setting");
  assert.equal(html().hasAttribute(ACCOUNT_ATTR), false);

  const home = await openPage(first.b);
  await synced(home);
  await home.shows(WORDS.e2eOff);
  assert.equal(home.root.querySelector(".account__notice"), null);
  assert.equal(w.sent.filter((s) => s.method === "POST" && s.path === "/holders").length, 1, "once");
});
