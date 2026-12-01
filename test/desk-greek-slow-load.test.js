// The Greek tab when its chapter's request stalls (STUDY-DESK-FIXES.md, E133):
// after a while the status offers Try again, which asks afresh, and whichever
// request brings the chapter first draws it. Driven, not read.
//
// Nothing here waits in real time. A loaded machine can overrun any wait, so
// that the slow message is up before a test looks for what came before it.
// The tests move the clock themselves.

import { test, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resetDom } from "./helpers/browser-env.mjs";

const john3 = readFileSync(new URL("../public/greek/text/john-3.json", import.meta.url), "utf8");
const answer = () => ({ ok: true, status: 200, json: async () => JSON.parse(john3) });

// Each fetch of a chapter waits on a hand-held promise, so a test decides when
// (and whether) each request answers.
let requests = [];
globalThis.fetch = (url) =>
  new Promise((resolve, reject) => {
    requests.push({ url: String(url), resolve, reject });
  });

const { createGreekTab } = await import("../src/scripts/desk/tab-greek.js");

// The tab times with window.setTimeout. happy-dom's window keeps the timers
// Node had when it loaded, which mock.timers doesn't reach, so the window's own
// two are pointed at the mocked ones.
beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout"] });
  mock.method(window, "setTimeout", (fn, ms) => setTimeout(fn, ms));
  mock.method(window, "clearTimeout", (id) => clearTimeout(id));
});
afterEach(() => {
  mock.restoreAll();
  mock.timers.reset();
});

// Lets whatever an answer sets off run: it is all promises, and every one of
// them settles before an immediate fires (which isn't mocked).
const flush = () => new Promise((r) => setImmediate(r));

const SLOW_AFTER = 1000; // the tab's wait before it offers Try again

let chapter = 3;
function tab() {
  resetDom();
  requests = [];
  document.body.innerHTML = `<div class="chapter-paragraphs"></div>`;
  // A chapter of its own per test: the loader keeps a chapter for the page.
  const here = { bookKey: "john", chapter: chapter++, label: "John" };
  const t = createGreekTab({ here, visible: () => true, openVerse: () => {}, slowAfter: SLOW_AFTER });
  document.body.append(t.el);
  return t;
}

const status = (t) => t.el.querySelector(".desk-greek__status")?.textContent ?? "";
const retry = (t) => t.el.querySelector(".desk-greek__retry");
const drawn = (t) => t.el.querySelectorAll(".desk-greek__w").length > 0;

test("a stalled request offers Try again, and a fresh request draws the chapter", async () => {
  const t = tab();
  const rendered = t.render();
  mock.timers.tick(SLOW_AFTER - 1);
  assert.match(status(t), /Loading the Greek/);
  assert.ok(!retry(t), "no Try again at first");
  mock.timers.tick(1);
  assert.match(status(t), /Still loading the Greek/);
  assert.ok(retry(t), "Try again is offered");
  retry(t).click();
  assert.equal(requests.length, 2, "Try again asks afresh, though the first is still pending");
  requests[1].resolve(answer());
  await rendered; // the first caller hears the second request's answer
  assert.ok(drawn(t), "the Greek is drawn");
  // The stalled request answering late changes nothing.
  requests[0].reject(new Error("gave up"));
  await flush();
  mock.timers.tick(SLOW_AFTER); // nor does the fresh request's wait running out
  assert.ok(drawn(t), "still drawn after the stalled request fails");
  assert.equal(status(t), "");
});

test("the stalled request answering first draws the chapter, and the newer one is ignored", async () => {
  const t = tab();
  t.render();
  mock.timers.tick(SLOW_AFTER);
  retry(t).click();
  requests[0].resolve(answer());
  await flush();
  assert.ok(drawn(t));
  const words = t.el.querySelectorAll(".desk-greek__w").length;
  requests[1].resolve(answer());
  await flush();
  mock.timers.tick(SLOW_AFTER);
  assert.equal(t.el.querySelectorAll(".desk-greek__w").length, words, "not drawn twice");
});

test("a failure still says so, and only the newest request may report one", async () => {
  const t = tab();
  t.render();
  mock.timers.tick(SLOW_AFTER);
  retry(t).click();
  requests[0].reject(new Error("stalled one failed"));
  await flush();
  assert.doesNotMatch(status(t), /couldn’t be loaded/, "the older request's failure isn't reported");
  requests[1].resolve({ ok: false, status: 503, json: async () => ({}) });
  await flush();
  assert.match(status(t), /couldn’t be loaded/);
  assert.ok(retry(t));
  mock.timers.tick(SLOW_AFTER);
  assert.match(status(t), /couldn’t be loaded/, "the slow message never replaces a failure");
});

test("a quick answer never shows the slow message", async () => {
  const t = tab();
  t.render();
  mock.timers.tick(SLOW_AFTER - 1);
  requests[0].resolve(answer());
  await flush();
  assert.ok(drawn(t));
  mock.timers.tick(SLOW_AFTER); // past when the slow message would have come
  assert.ok(drawn(t));
  assert.equal(status(t), "");
});
