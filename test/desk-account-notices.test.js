// test/desk-account-notices.test.js
//
// The service's notices on the account page (src/scripts/desk/account/
// notices.js; the notice's third step, 2026-12-16), driven the way a reader
// meets them: the real page over the real store, the real connector, and
// the notebook service's own code (test/helpers/account-page.mjs), with the
// notices written as BVJ's script writes them (the service's
// scripts/notice-lib.mjs, through `w.service.scriptDb`). What a notice is
// and how one reads is test/desk-notice.test.js's; what a reading page says
// of one is test/desk-sync-account-notice.test.js's.

import { test } from "node:test";
import assert from "node:assert/strict";

import "./helpers/browser-env.mjs";

const { PHONE, SAFARI_MAC, browser, openPage, synced, until, world } = await import("./helpers/account-page.mjs");
const { notices: script } = await import("./helpers/real-notebook-service.mjs");
const { WORDS } = await import("../src/lib/desk-account-words.mjs");
const { NOTICES_TITLE, NOTICE_OK, NOTICE_TITLE, SUSPENDED_WORDS } = await import("../src/lib/desk-notice.mjs");

/** A notice's reference, as the service answers it: the first eight hexadecimal digits of its id, in capitals. */
const refOf = (id) => `${id.slice(0, 4)}-${id.slice(4, 8)}`.toUpperCase();
const { openSyncDb } = await import("../src/scripts/desk/sync/sync-db.js");

/** The vectors' service key 1 (workers/notebook-service/.dev.vars.example), which protects nothing: the default setup needs one. */
const VECTOR_KEY = {
  SERVICE_KEY_CURRENT: "1",
  SERVICE_KEY_1: "HVVr7GhtQIr6cq0oqduFn9qsprfkoZJWUpGJ74i80Uw",
  SERVICE_KEY_PUBLIC_1: "BLRhtMXAXogqJI3D0g8rNU0Q9vb-cIiP59wOEbN28AtHukUmu41Mx2l3afPpWC0cH5Q49DSEhF36yGnSpLDBwdM",
};

const root = () => document.querySelector("[data-account-page]");
const sections = () => [...root().querySelectorAll(".account__section")];
const section = (title) => sections().find((el) => el.querySelector("h2")?.textContent === title) ?? null;
const boxes = () => [...root().querySelectorAll(".account__notice--service")];
const sentTo = (w, method, path) => w.sent.filter((request) => request.method === method && request.path === path);
const filled = (page) => until(() => section(WORDS.e2eTitle)?.hidden === false, `the home to fill in; it shows: ${page.text().slice(0, 300)}`);

/** The one account the service holds, by its own id. */
const accountId = (w) => w.service.sql.prepare("SELECT id FROM accounts").get().id;

/** What the service holds of a notice: its `shown`. */
const shownAt = (w, id) => w.service.sql.prepare("SELECT shown FROM notices WHERE id = ?").get(id)?.shown ?? null;

async function kept(b) {
  const db = await openSyncDb({ idb: b.idb });
  try {
    return await db.get("notices");
  } finally {
    db.close();
  }
}

/** A reader with an account and a notebook set up the default way, on a computer. */
async function setUpDefault(w, b = browser(w)) {
  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.setupTitle);
  await page.press(WORDS.setupGo);
  await page.shows(WORDS.homeTitle);
  await synced(page);
  await filled(page);
  return { b, page };
}

const BREACH = { learned: "2026-12-10", exposed: "The sealed records of a few accounts may have been read, this one among them.", done: "We changed every key the service holds." };
const POLICY = { which: "privacy", effective: "2027-01-20", what: "It says what a notice from the service is." };

test("a notice to the account and one to every account are put in front of the reader on the home, in full, with the link and “OK”; “OK” marks it shown, and it is then only listed", async () => {
  const w = world(VECTOR_KEY);
  const { b, page } = await setUpDefault(w);
  const [breach] = await script.writeNotice(w.service.scriptDb, "breach", BREACH, [{ account: accountId(w) }]);
  const [policy] = await script.writeNotice(w.service.scriptDb, "policy", POLICY, "every");

  const home = await openPage(b);
  await synced(home);
  await until(() => boxes().length === 2, `both notices; the page shows: ${home.text().slice(0, 300)}`);
  // Each under the spec's title, with its own words as they came. (Written in the same moment, the two
  // are listed in the order of their ids, so each is found by its words.)
  const boxOf = (text) => boxes().find((box) => box.querySelector(".account__notice-words").textContent === text);
  const first = boxOf(breach.text);
  const second = boxOf(policy.text);
  assert.ok(first && second);
  assert.equal(first.querySelector(".account__notice-title").textContent, NOTICE_TITLE);
  assert.equal(first.querySelector(".account__notice-words").textContent, breach.text);
  assert.match(breach.text, /^On December 10, 2026, we learned that someone got into the LIT Bible account service without permission\./);
  assert.equal(first.querySelector(".account__notice-meta").textContent, `Reference: ${refOf(breach.id)}`);
  const link = first.querySelector("a.account__more");
  assert.equal(link.getAttribute("href"), "/privacy/");
  assert.equal(link.textContent, "Read what we know");
  assert.equal(second.querySelector(".account__notice-words").textContent, policy.text);
  assert.equal(second.querySelector(".account__notice-meta"), null, "a notice to every account has no reference");
  assert.equal(second.querySelector("a.account__more").textContent, "Read the change");
  assert.equal(section(NOTICES_TITLE), null, "nothing put away yet");
  // The box sits above the sync's status: the one way LIT Bible can reach the reader comes first.
  assert.ok(root().querySelector(".account__notices-slot").compareDocumentPosition(section(WORDS.syncTitle)) & Node.DOCUMENT_POSITION_FOLLOWING);

  // "OK" on the first: the mark goes to the service, and the notice moves to the list.
  const before = sentTo(w, "POST", "/notices/shown").length;
  first.querySelector("button").click();
  await until(() => boxes().length === 1, "one box left");
  assert.equal(sentTo(w, "POST", "/notices/shown").length, before + 1);
  assert.deepEqual(sentTo(w, "POST", "/notices/shown").at(-1).body, { ids: [breach.id] });
  assert.ok(shownAt(w, breach.id), "the service holds the mark");
  assert.equal(boxes()[0].querySelector(".account__notice-words").textContent, policy.text);
  const list = section(NOTICES_TITLE);
  assert.ok(list, "the notice put away is listed");
  assert.equal(list.querySelectorAll(".account__notice-read").length, 1);
  assert.equal(list.querySelector(".account__notice-words").textContent, breach.text);
  assert.match(list.querySelector(".account__hint").textContent, /^Posted December \d+, 2026 · Reference: /);
  assert.equal(list.querySelector("a.account__more").getAttribute("href"), "/privacy/");
  assert.equal(await kept(b), undefined, "nothing kept here: the service took the mark");

  // The second, and the next visit: nothing to put away, both listed.
  await home.press(NOTICE_OK);
  await until(() => boxes().length === 0, "no box left");
  const again = await openPage(b);
  await synced(again);
  await filled(again);
  assert.equal(boxes().length, 0);
  assert.equal(section(NOTICES_TITLE).querySelectorAll(".account__notice-read").length, 2);
  // The mark is the account's: a second computer that signs in is shown neither.
  const second2 = browser(w, { creds: b.creds, userAgent: SAFARI_MAC });
  const other = await openPage(second2);
  await other.press(WORDS.signInPasskey);
  await other.shows(WORDS.joined);
  await synced(other);
  await filled(other);
  assert.equal(boxes().length, 0, "shown once across devices");
  assert.equal(section(NOTICES_TITLE)?.querySelectorAll(".account__notice-read").length, 2);
  void page;
});

test("a suspended account: the home shows the notice as the stop, with “Write to us” and “Stop syncing in this browser,” keeps “Delete account…,” and offers nothing the service would refuse; lifted, it syncs again", async () => {
  const w = world(VECTOR_KEY);
  const { b } = await setUpDefault(w);
  const { notice } = await script.suspend(w.service.scriptDb, { account: accountId(w) }, { reason: "of a test", closeOn: "2027-01-15" });
  assert.match(notice.text, /^We have suspended this account because of a test\. Syncing has stopped\. Your Notebook is still on each of your devices, and you can still delete your account\./);

  const home = await openPage(b);
  await synced(home, "suspended");
  await until(() => root().querySelector(".account__stop--suspended"), "the stop");
  const stop = root().querySelector(".account__stop--suspended");
  assert.equal(stop.querySelector("p").textContent, notice.text);
  assert.equal(stop.querySelector(".account__notice-meta").textContent, `Reference: ${refOf(notice.id)}`);
  const link = stop.querySelector(".account__links a.kit-go"); // a link on its own line, under the words
  assert.equal(link.getAttribute("href"), "/contact/");
  assert.equal(link.textContent, "Write to us");
  assert.ok(home.button(WORDS.stopLeave), "syncing can be stopped here");
  assert.equal(home.button(WORDS.stopJoin), null, "nothing to join again");
  assert.equal(home.button(WORDS.stopSignIn), null);
  // The notice is also put in front of the reader as any notice is, with "OK," until it is marked.
  await until(() => boxes().length === 1, "the notice's box");
  assert.equal(boxes()[0].querySelector(".account__notice-words").textContent, notice.text);
  // What the service refuses isn't offered: the three sections that need the key, and the ways to sign in.
  for (const title of [WORDS.e2eTitle, WORDS.devicesTitle, WORDS.recoveryTitle]) assert.equal(section(title).hidden, true, title);
  await until(() => root().querySelector(".account__rest").hidden === false, "the rest of the home");
  await until(() => section(WORDS.waysTitle).hidden === true, "the ways to sign in, hidden");
  assert.ok(home.button(WORDS.deleteOpen), "deleting the account is still offered");
  assert.ok(home.button(WORDS.signOut));
  // The status line says the same, with no "Review" on the account page itself.
  const line = root().querySelector(".desk-sync__line");
  assert.equal(line.textContent, notice.text);
  assert.equal(root().querySelector(".desk-sync__link").getAttribute("href"), "/contact/");
  assert.equal(root().querySelector(".desk-sync__again").hidden, true);

  // "OK" marks the notice shown (the session is open, and marking is one of the five requests answered).
  await home.press(NOTICE_OK);
  await until(() => boxes().length === 0, "put away");
  assert.ok(shownAt(w, notice.id));
  assert.ok(root().querySelector(".account__stop--suspended"), "the stop stays while the suspension does");

  // Lifted: a page opened afterward syncs again, with nothing asked of the reader.
  await script.lift(w.service.scriptDb, { account: accountId(w) });
  const after = await openPage(b);
  await synced(after);
  await filled(after);
  assert.equal(root().querySelector(".account__stop--suspended"), null);
  assert.equal(section(NOTICES_TITLE), null, "the suspended notice went with the suspension");
});

test("a phone shows the notices with the account's basics; its session can't mark one, so “OK” keeps the id here and shows it no more", async () => {
  const w = world(VECTOR_KEY);
  const { b } = await setUpDefault(w);
  const [policy] = await script.writeNotice(w.service.scriptDb, "policy", POLICY, "every");
  await script.writeNotice(w.service.scriptDb, "demand", { form: "before", instrument: "subpoena", issuer: "the Court", number: "12", what: "account", received: "2026-12-14", answerBy: "2027-01-04" }, [{ account: accountId(w) }]);

  const phone = browser(w, { desk: false, userAgent: PHONE, creds: b.creds });
  const page = await openPage(phone);
  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.phoneHasNotebook);
  await until(() => boxes().length === 1, `the policy notice; the page shows: ${page.text().slice(0, 300)}`);
  assert.equal(boxes()[0].querySelector(".account__notice-words").textContent, policy.text, "a demand is listed only to an open session (140)");

  const before = sentTo(w, "POST", "/notices/shown").length;
  await page.press(NOTICE_OK);
  await until(() => boxes().length === 0, "put away here");
  assert.equal(sentTo(w, "POST", "/notices/shown").length, before + 1, "the mark was tried");
  assert.equal(shownAt(w, policy.id), null, "and refused: a session that isn't open can't say it");
  assert.deepEqual((await kept(phone)).shown, [policy.id], "so the id is kept here");
  assert.ok(section(NOTICES_TITLE), "and the notice is listed as read");

  // The computer that holds the notebook is still shown it: the mark is the account's, and none was made.
  const home = await openPage(b);
  await synced(home);
  await filled(home);
  assert.equal(boxes().length, 2, "the policy notice and the demand");
  // Written in the same moment, the two are listed in the order of their ids, which are random, so the
  // demand's box is found by its words, never by its place.
  const demand = boxes().find((box) => /^On December 14, 2026, we received a subpoena/.test(box.querySelector(".account__notice-words").textContent));
  assert.ok(demand, "the demand's box");
  assert.match(demand.querySelector(".account__notice-words").textContent, /^On December 14, 2026, we received a subpoena from the Court, number 12, that requires us to give details about your account\./);
  assert.equal(demand.querySelector("a.account__more").getAttribute("href"), "/privacy/#privacy-legal");
  assert.equal(demand.querySelector("a.account__more").textContent, "How we handle a demand");
});

test("a refusal the account page meets under a suspension is said in words that name the notice", async () => {
  const { failureWords } = await import("../src/lib/desk-account-words.mjs");
  const refused = { name: "AccountRefusal", word: "suspended", is: (w) => w === "suspended" };
  assert.equal(failureWords(refused), "Your account is suspended, so this can’t be done. The notice on your account page says why. Nothing was changed.");
  assert.match(SUSPENDED_WORDS, /in this browser/);
});
