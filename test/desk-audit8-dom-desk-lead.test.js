// What Study's followed LIT tab tells the page, driven (Audit 8, LG8-8: cut
// from desk-page.js into desk/desk-lead.js; over the panes of tabs since
// Featherboa's Phase 9b). The follow's own rules are bookmark-follow's; these
// hold the reporting: only a move of the followed LIT tab's place is told,
// the opening place isn't, and a tour tells nothing. Continue reading
// (desk-last-read.js) is what shows it here.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";

const { createLeadReporter } = await import("../src/scripts/desk/desk-lead.js");
const { freshState, getPlace, leadLit, openThing, selectTab, setLitAt, tabsOf } = await import("../src/lib/desk-study.mjs");
const { LAST_READ_WAIT_MS } = await import("../src/scripts/desk/desk-last-read.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const lastRead = () => JSON.parse(localStorage.getItem("lit_last_read") ?? "null");
const SCRIPTURE = { kind: "scripture" };

function desk({ frozen = false } = {}) {
  resetDom("http://localhost/study/");
  localStorage.clear();
  let state = freshState({ passage: "john 3:16" });
  const lit = leadLit(getPlace(state, SCRIPTURE));
  const reporter = createLeadReporter({ store: null, ctx, drafts: { mark: [16] }, getPlace: () => getPlace(state, SCRIPTURE), frozen: () => frozen });
  return { reporter, move: (at) => { state = setLitAt(state, SCRIPTURE, lit.id, at); }, unfreeze: () => { frozen = false; } };
}

test("the followed LIT tab's place, in last-read's shape", () => {
  const { reporter } = desk();
  assert.deepEqual(reporter.position(), { book: "john", chapter: 3, verse: 16, view: "desk" });
});

test("a commit that doesn't move the followed LIT tab tells nothing; one that does is kept for Continue reading", async () => {
  const { reporter, move } = desk();
  reporter.tell();
  await settle(LAST_READ_WAIT_MS + 50);
  assert.equal(lastRead(), null, "the opening place isn't reading");
  move("romans 8:3");
  reporter.tell();
  await settle(LAST_READ_WAIT_MS + 50);
  assert.equal(lastRead()?.book, "romans");
  assert.equal(lastRead()?.chapter, 8);
  assert.equal(lastRead()?.verse, 3);
});

// E153 (BVJ, 2026-11-18): “scrolling a second LIT pane moves the bookmark to
// follow it with no dialog.” A second LIT tab now. Driven through the page's
// own reporting.
test("E153: a second LIT tab taking the lead and scrolling on from the bookmark pauses it and asks, and never moves it", async () => {
  resetDom("http://localhost/study/");
  localStorage.clear();
  sessionStorage.clear();
  const record = { schema: 1, created: "2026-10-01T00:00:00Z", modified: "2026-10-01T00:00:00Z", client: "web/test", contentVersion: "v1", labels: [], id: "r1", kind: "bookmark", follow: true, bookKey: "romans", chapter: 8, verse: 30, endVerse: 30 };
  const writes = [];
  const store = {
    change: async (build) => {
      const plan = await build({ get: async (id) => (id === record.id ? record : null), all: async () => [record], byChapter: async () => [record] });
      if (plan) writes.push(plan);
      return plan;
    },
  };
  sessionStorage.setItem("lit-desk-follow", JSON.stringify({ id: "r1", bookKey: "romans" }));
  let state = freshState({ passage: "romans 8:30" });
  const first = leadLit(getPlace(state, SCRIPTURE));
  // A second LIT tab, in the second pane, at the same place: opened fresh, it
  // is not the one followed while another LIT tab is.
  state = openThing(state, SCRIPTURE, { kind: "lit", at: "romans 8:30" }, { pane: 1, fresh: true });
  const second = tabsOf(getPlace(state, SCRIPTURE)).find((t) => t.tab.kind === "lit" && t.tab.id !== first.id).tab;
  assert.equal(leadLit(getPlace(state, SCRIPTURE)).id, first.id, "a fresh LIT tab doesn't take the lead");
  const reporter = createLeadReporter({ store, ctx, drafts: {}, getPlace: () => getPlace(state, SCRIPTURE), frozen: () => false });
  const flag = () => JSON.parse(sessionStorage.getItem("lit-desk-follow"));
  assert.equal(flag().pane, first.id, "it follows the LIT tab followed when the page opens");

  state = selectTab(state, SCRIPTURE, second.id); // the reader clicks the second LIT tab
  reporter.tell();
  state = setLitAt(state, SCRIPTURE, second.id, "romans 8:33");
  reporter.tell();
  await settle(400); // past the wait for a duplicated tab's answer
  state = setLitAt(state, SCRIPTURE, second.id, "romans 8:36");
  reporter.tell();
  await settle(LAST_READ_WAIT_MS + 50); // and Continue reading's save, so it lands in this test
  assert.equal(writes.length, 0, "the bookmark never moved");
  assert.equal(flag().paused, true);
  assert.match(document.querySelector(".desk-undo__text")?.textContent ?? "", /staying at Romans 8:30 while you look around/);
  assert.equal(document.querySelector(".desk-undo__undo")?.textContent, "Move it here");
  sessionStorage.clear();
});

test("while a tour has the panes, nothing is told; a draft chapter is never kept", async () => {
  const t = desk({ frozen: true });
  t.move("romans 8:3");
  t.reporter.tell();
  await settle(LAST_READ_WAIT_MS + 50);
  assert.equal(lastRead(), null, "frozen");
  t.unfreeze();
  t.move("mark 16:9");
  t.reporter.tell();
  await settle(LAST_READ_WAIT_MS + 50);
  assert.equal(lastRead(), null, "a draft");
});
