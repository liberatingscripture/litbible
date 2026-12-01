// test/desk-first-use.test.js
//
// src/lib/desk-first-use.mjs: the Notebook's foot line, "Start here," the line for
// Safari and the tour's bookkeeping. Every rule takes the
// time as an argument, so these run against a fixed `now`.

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  CONTACT_HREF, DESK_STAGE, DESK_TOUR_LINK, DESK_TOUR_PARTS, DESK_TOUR_STEPS, REMIND_AFTER_DAYS, SAFARI_LINE,
  DESK_TOUR_KEY, SHEET_TOUR_KEY, SHEET_TOUR_LINK, SHEET_TOUR_PARTS, SHEET_TOUR_STEPS,
  TOUR_KEY, TOUR_LINK, TOUR_PARTS, TOUR_STEPS,
  BACK_UP, KEPT_HERE, KEPT_LINKED, NEW_HERE, SHOW_ME_HOW, START_HERE,
  FEEDBACK_HREF, FEEDBACK_LABEL, agoPhrase, backupDue, daysSince, footLine, isDesktopSafari, localDay, parseTourState, planTour, readLastExport,
  savedLine, startHereShown, stepBody, tourOffer, withLater, withNever, withOffered, withSeen,
  FIRST_VISIT, notebookEmpty,
} from "../src/lib/desk-first-use.mjs";

const NOW = new Date("2026-10-12T12:00:00Z");
const ago = (days, extraHours = 0) => new Date(NOW.getTime() - days * 86_400_000 - extraHours * 3_600_000).toISOString();

test("lastExport reads as an ISO string, or as never", () => {
  assert.equal(readLastExport(ago(2)), ago(2));
  assert.equal(readLastExport({ at: ago(2) }), ago(2));
  for (const bad of [undefined, null, "", "yesterday", 5, {}, { at: 4 }]) assert.equal(readLastExport(bad), null);
});

test("days since counts whole days, never negative", () => {
  assert.equal(daysSince(ago(0, 5), NOW), 0);
  assert.equal(daysSince(ago(3, 1), NOW), 3);
  assert.equal(daysSince(ago(7), NOW), 7);
  assert.equal(daysSince(new Date(NOW.getTime() + 3_600_000).toISOString(), NOW), 0);
  assert.equal(daysSince("nonsense", NOW), null);
  assert.equal(daysSince(null, NOW), null);
});

test("how long ago is said in plain words", () => {
  assert.equal(agoPhrase(0), "today");
  assert.equal(agoPhrase(1), "yesterday");
  assert.equal(agoPhrase(3), "3 days ago");
});

test("the foot line's words: where the notebook is kept, and the way to the backup", () => {
  assert.equal(KEPT_HERE, "Kept in this browser only.");
  assert.equal(KEPT_LINKED, "Kept in this browser and in your account.");
  assert.equal(BACK_UP, "Back up…");
});

test("the foot line, unlinked and not due: where the notebook is kept, with a way to back up once it holds something", () => {
  const facts = { hasRecords: true, now: NOW };
  assert.deepEqual(footLine({ ...facts, lastExport: ago(1) }), { text: KEPT_HERE, due: false, backUp: true });
  // An empty notebook has nothing to back up.
  assert.deepEqual(footLine({ hasRecords: false, now: NOW }), { text: KEPT_HERE, due: false, backUp: false });
  // No backup yet, and the oldest record is under a week old.
  assert.deepEqual(footLine({ ...facts, oldest: ago(REMIND_AFTER_DAYS - 1, 23) }), { text: KEPT_HERE, due: false, backUp: true });
});

test("the foot line, unlinked and due: when the last backup was made, at exactly REMIND_AFTER_DAYS days", () => {
  assert.equal(REMIND_AFTER_DAYS, 7);
  const facts = { hasRecords: true, now: NOW };
  // The boundary: 7 days is due, a minute short of it is not.
  assert.deepEqual(footLine({ ...facts, lastExport: ago(7) }), { text: "Last backed up 7 days ago.", due: true, backUp: true });
  assert.equal(footLine({ ...facts, lastExport: ago(6, 23) }).due, false);
  assert.equal(footLine({ ...facts, lastExport: ago(6, 23) }).text, KEPT_HERE);
  assert.deepEqual(footLine({ ...facts, lastExport: ago(9) }), { text: "Last backed up 9 days ago.", due: true, backUp: true });
  // Never backed up: due 7 days after the oldest record, and the line says so.
  assert.deepEqual(footLine({ ...facts, oldest: ago(7) }), { text: "Not backed up yet.", due: true, backUp: true });
  assert.equal(footLine({ ...facts, oldest: ago(6, 23) }).due, false);
  // A backup on record wins over the age of the oldest record.
  assert.equal(footLine({ ...facts, lastExport: ago(1), oldest: ago(90) }).due, false);
  // Nothing to lose, nothing due.
  assert.deepEqual(footLine({ hasRecords: false, lastExport: ago(30), now: NOW }), { text: KEPT_HERE, due: false, backUp: false });
});

test("the foot line, linked: the account's words, never due, no backup link, and never \"this browser only\"", () => {
  for (const facts of [
    { hasRecords: true, lastExport: ago(30), oldest: ago(90) },
    { hasRecords: true },
    { hasRecords: false },
  ]) {
    const line = footLine({ ...facts, linked: true, now: NOW });
    assert.deepEqual(line, { text: KEPT_LINKED, due: false, backUp: false });
    assert.doesNotMatch(line.text, /only/);
  }
});

test("backupDue is the rule the foot line uses (E113)", () => {
  const base = { hasRecords: true, now: NOW };
  assert.equal(backupDue({ ...base, oldest: ago(10) }), true);
  assert.equal(backupDue({ ...base, oldest: ago(2) }), false);
  assert.equal(backupDue({ ...base, lastExport: ago(REMIND_AFTER_DAYS) }), true);
  assert.equal(backupDue({ ...base, lastExport: ago(30) }), true);
  assert.equal(backupDue({ ...base, lastExport: ago(REMIND_AFTER_DAYS - 1, 23) }), false);
  assert.equal(backupDue({ ...base, lastExport: ago(0) }), false);
  assert.equal(backupDue({ ...base, hasRecords: false, lastExport: ago(30) }), false);
  assert.equal(backupDue({ ...base }), false, "no backup and no record age: nothing to count from");
});

test("Start here shows until any tour step is seen or the reader says they know their way around", () => {
  assert.equal(startHereShown(null), true);
  assert.equal(startHereShown("[]"), true);
  // A tour begun and left counts as met.
  assert.equal(startHereShown(JSON.stringify(["actions"])), false);
  assert.equal(startHereShown(JSON.stringify(["offered", "margin"])), false);
  // The offer made, with nothing seen, doesn't end it; the never marker does.
  assert.equal(startHereShown(JSON.stringify(["offered"])), true);
  assert.equal(startHereShown(JSON.stringify(["later:2026-10-14"])), true);
  assert.equal(startHereShown(JSON.stringify(withNever([]))), false);
  assert.equal(startHereShown(JSON.stringify(withNever(["actions"]))), false);
  // Ids this code doesn't know aren't steps seen.
  assert.equal(startHereShown(JSON.stringify(["greek", "future-step"])), true);
  // An unreadable stored value reads as nothing seen.
  for (const bad of ["not json", "{", '{"a":1}', "5", '"never"', undefined]) assert.equal(startHereShown(bad), true, String(bad));
  // Another tour's steps are read against its own list.
  assert.equal(startHereShown(JSON.stringify(["panes"]), DESK_TOUR_STEPS), false);
  assert.equal(startHereShown(JSON.stringify(["panes"])), true);
});

test("Start here's words, the empty state's button, and the first mark's line", () => {
  assert.deepEqual({ ...START_HERE }, { lead: "Start here:", take: "Take the tour", skip: "I know my way around" });
  assert.ok(Object.isFrozen(START_HERE));
  assert.equal(SHOW_ME_HOW, "Show me how");
  assert.equal(NEW_HERE, "New here? Take the tour");
  for (const s of [...Object.values(START_HERE), SHOW_ME_HOW, NEW_HERE]) assert.doesNotMatch(s, /[—"']/);
});

test("Study's empty state says AC-01's words, its tour button is Start here's, and its foot reads as one sentence", () => {
  assert.deepEqual({ ...FIRST_VISIT }, {
    title: "Your notebook is empty, and it is yours",
    mark: "Open a chapter and mark a verse",
    sheet: "Start a sheet from a template",
    tour: "Take the tour",
    footBefore: "To keep it in step across your devices, ",
    footLink: "set up an account or sign in",
    footAfter: ".",
  });
  assert.ok(Object.isFrozen(FIRST_VISIT));
  assert.equal(FIRST_VISIT.tour, START_HERE.take);
  assert.equal(FIRST_VISIT.footBefore + FIRST_VISIT.footLink + FIRST_VISIT.footAfter,
    "To keep it in step across your devices, set up an account or sign in.");
  // A heading and labels: no closing period, no straight quotes or em dashes.
  for (const s of Object.values(FIRST_VISIT)) assert.doesNotMatch(s, /[—"']/);
  for (const s of [FIRST_VISIT.title, FIRST_VISIT.mark, FIRST_VISIT.sheet, FIRST_VISIT.tour]) assert.doesNotMatch(s, /\.$/);
});

test("the notebook is empty while it holds only the trash's records and another client's reading places (AC-05)", () => {
  for (const none of [[], undefined, null, "notes", {}, [null, undefined]]) assert.equal(notebookEmpty(none), true, JSON.stringify(none));
  assert.equal(notebookEmpty([{ kind: "trash" }, { kind: "place" }, { kind: "trash" }]), true);
  // Whatever else a reader made, a kind this code doesn't know included, is something.
  for (const kind of ["highlight", "note", "bookmark", "markRule", "label", "sheet", "footnotePin", "collection", "hidden"]) {
    assert.equal(notebookEmpty([{ kind: "trash" }, { kind }]), false, kind);
  }
});

test("the foot says when the notebook was last backed up", () => {
  assert.equal(savedLine(undefined, NOW), "Not backed up yet.");
  assert.equal(savedLine("garbage", NOW), "Not backed up yet.");
  assert.equal(savedLine(ago(0, 2), NOW), "Last backed up today.");
  assert.equal(savedLine(ago(1), NOW), "Last backed up yesterday.");
  assert.equal(savedLine(ago(3), NOW), "Last backed up 3 days ago.");
});

test("desktop Safari is told apart from the browsers that borrow its name", () => {
  const safari =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";
  const chrome =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
  const edge = `${chrome} Edg/126.0.0.0`;
  const opera = `${chrome} OPR/110.0.0.0`;
  const firefox = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:127.0) Gecko/20100101 Firefox/127.0";
  const iphone =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
  const windowsChrome =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
  assert.equal(isDesktopSafari(safari), true);
  for (const ua of [chrome, edge, opera, firefox, iphone, windowsChrome, "", undefined]) {
    assert.equal(isDesktopSafari(ua), false, String(ua));
  }
  assert.match(SAFARI_LINE, /seven days/);
});

test("the tour's steps have unique ids and wording for every view they may meet", () => {
  const ids = TOUR_STEPS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of TOUR_STEPS) {
    assert.ok(s.views.length && s.views.every((v) => ["study", "prose"].includes(v)), s.id);
    assert.ok(TOUR_PARTS[s.part], s.id);
    for (const view of s.views) assert.ok(stepBody(s, view).length > 20, `${s.id}/${view}`);
    // Reader-facing prose: no em dashes, no straight quotes.
    for (const text of [s.title, ...Object.values(s.body)]) assert.doesNotMatch(text, /[—"']/);
  }
});

test("the tour state reads a list of strings and nothing else", () => {
  assert.deepEqual(parseTourState(null).seen, []);
  assert.deepEqual(parseTourState("not json").seen, []);
  assert.deepEqual(parseTourState('{"a":1}').seen, []);
  assert.deepEqual(parseTourState('["actions", 5, "margin"]').seen, ["actions", "margin"]);
  // Ids this code doesn't know are kept in the list, not counted as steps.
  const p = parseTourState('["actions","future-step","offered","offered:margin"]');
  assert.deepEqual(p.seen, ["actions"]);
  assert.equal(p.offeredWhole, true);
  assert.deepEqual(p.offeredSteps, ["margin"]);
  assert.deepEqual(p.list, ["actions", "future-step", "offered", "offered:margin"]);
});

test("marking steps seen or offered adds without repeating", () => {
  assert.deepEqual(withSeen(["a"], ["a", "b"]), ["a", "b"]);
  assert.deepEqual(withOffered([]), ["offered"]);
  assert.deepEqual(withOffered(["offered"]), ["offered"]);
  assert.deepEqual(withOffered([], ["x", "y"]), ["offered:x", "offered:y"]);
});

test("the whole tour is offered once, then never unasked", () => {
  assert.equal(tourOffer(null).kind, "first");
  assert.equal(tourOffer("[]").kind, "first");
  const offered = JSON.stringify(withOffered([]));
  assert.equal(tourOffer(offered).kind, null);
});

test("a reader who has seen the tour is offered only what is new, once", () => {
  const all = TOUR_STEPS.map((s) => s.id);
  assert.equal(tourOffer(JSON.stringify(all)).kind, null);

  // A later phase adds steps: simulate by a reader who saw all but two.
  const some = all.slice(0, -2);
  const offer = tourOffer(JSON.stringify(some));
  assert.equal(offer.kind, "new");
  assert.deepEqual(offer.ids, all.slice(-2));

  // Once those were offered, they are not offered again.
  const after = JSON.stringify(withOffered(some, offer.ids));
  assert.equal(tourOffer(after).kind, null);
});

test("localDay is the local calendar day, zero-padded", () => {
  assert.equal(localDay(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
  assert.equal(localDay(new Date(2026, 9, 14, 0, 1)), "2026-10-14");
  assert.equal(localDay(new Date(2026, 11, 31, 12)), "2026-12-31");
});

test("no tour step id collides with a marker", () => {
  for (const s of TOUR_STEPS) {
    assert.ok(s.id !== "never" && !s.id.startsWith("later:") && !s.id.startsWith("offered"), s.id);
  }
});

test("the tour state reads never and the later day", () => {
  assert.equal(parseTourState(null).never, false);
  assert.equal(parseTourState(null).laterDay, null);
  assert.equal(parseTourState('["never"]').never, true);
  assert.equal(parseTourState('["later:2026-10-14"]').laterDay, "2026-10-14");
  // Malformed markers are ignored but kept in the list.
  const bad = parseTourState('["later:","later:2026-1-4","later:2026-10-14x","later: 2026-10-14","Later:2026-10-14"]');
  assert.equal(bad.laterDay, null);
  assert.equal(bad.list.length, 5);
  // Several somehow: the greatest wins.
  assert.equal(parseTourState('["later:2026-10-14","later:2026-11-02","later:2026-09-30"]').laterDay, "2026-11-02");
  // Offer markers are unaffected.
  const p = parseTourState('["offered","offered:margin","later:2026-10-14","never"]');
  assert.equal(p.offeredWhole, true);
  assert.deepEqual(p.offeredSteps, ["margin"]);
  assert.deepEqual(p.seen, []);
});

test("a later day and a never are recorded without repeating or mutating", () => {
  const start = ["actions", "later:2026-10-10"];
  assert.deepEqual(withLater(start, "2026-10-14"), ["actions", "later:2026-10-14"]);
  assert.deepEqual(start, ["actions", "later:2026-10-10"]);
  assert.deepEqual(withLater([], "2026-10-14"), ["later:2026-10-14"]);

  assert.deepEqual(withNever(["actions", "later:2026-10-14"]), ["actions", "never"]);
  assert.deepEqual(withNever(["never"]), ["never"]);
  assert.deepEqual(withNever([]), ["never"]);
  const l = ["later:2026-10-14"];
  withNever(l);
  assert.deepEqual(l, ["later:2026-10-14"]);
});

test("never ends every offer, first or new", () => {
  assert.equal(tourOffer(JSON.stringify(["never"])).kind, null);
  assert.equal(tourOffer(JSON.stringify(["never"]), { today: "2030-01-01" }).kind, null);
  const some = TOUR_STEPS.map((s) => s.id).slice(0, -2);
  assert.equal(tourOffer(JSON.stringify(some)).kind, "new");
  assert.equal(tourOffer(JSON.stringify(withNever(some))).kind, null);
  assert.equal(tourOffer(JSON.stringify(withNever(some)), { today: "2030-01-01" }).kind, null);
});

test("Remind me later holds the offer until a later day", () => {
  const first = JSON.stringify(withLater([], "2026-10-14"));
  assert.deepEqual(tourOffer(first, { today: "2026-10-14" }), { kind: null, list: ["later:2026-10-14"], snoozed: true });
  assert.equal(tourOffer(first, { today: "2026-10-13" }).snoozed, true);
  assert.equal(tourOffer(first, { today: "2026-10-15" }).kind, "first");
  assert.equal(tourOffer(first, { today: "2026-10-15" }).snoozed, undefined);
  // Without `today`, the later marker isn't consulted.
  assert.equal(tourOffer(first).kind, "first");

  const some = TOUR_STEPS.map((s) => s.id).slice(0, -2);
  const waiting = JSON.stringify(withLater(some, "2026-10-14"));
  assert.equal(tourOffer(waiting, { today: "2026-10-14" }).snoozed, true);
  const back = tourOffer(waiting, { today: "2026-10-15" });
  assert.equal(back.kind, "new");
  assert.equal(back.ids.length, 2);
});

test("old data holding only the offered marker still makes no first offer", () => {
  assert.equal(tourOffer('["offered"]', { today: "2026-10-14" }).kind, null);
  assert.equal(tourOffer('["offered"]').kind, null);
});

test("a tour takes the steps whose target is on the page, numbered", () => {
  const steps = planTour({ available: new Set(["actions", "panel", "kept", "search"]) });
  assert.deepEqual(steps.map((s) => s.id), ["actions", "panel", "search", "kept"]);
  assert.deepEqual(steps.map((s) => `${s.number} of ${s.of}`), ["1 of 4", "2 of 4", "3 of 4", "4 of 4"]);

  const fresh = planTour({ available: new Set(TOUR_STEPS.map((s) => s.id)), only: ["kept", "gone"] });
  assert.deepEqual(fresh.map((s) => s.id), ["kept"]);
  assert.equal(fresh[0].of, 1);

  assert.deepEqual(planTour({ available: new Set() }), []);
});

test("a tour leaves out the steps that don't belong to the page's view", () => {
  const all = new Set(TOUR_STEPS.map((s) => s.id));
  // An article or the glossary: no notes there in version 1 (N11, BVJ 2026-10-29),
  // so nothing from "Marking the text".
  const prose = planTour({ available: all, view: "prose" }).map((s) => s.id);
  for (const id of ["actions", "note", "margin"]) assert.ok(!prose.includes(id), id);
  assert.ok(prose.length);
});

test("where the browser keeps no notebook, the tour leaves out marking the text and keeping it (BA34)", () => {
  const all = new Set(TOUR_STEPS.map((s) => s.id));
  for (const view of ["study", "prose"]) {
    const ids = planTour({ available: all, view, canKeep: false }).map((s) => s.id);
    assert.ok(ids.length, view);
    for (const s of TOUR_STEPS) {
      if (s.notebook) assert.ok(!ids.includes(s.id), `${view}: ${s.id}`);
    }
    // No step is left from "Marking the text".
    assert.ok(planTour({ available: all, view, canKeep: false }).every((s) => s.part !== 0), view);
  }
  const study = planTour({ available: all, view: "study", canKeep: false }).map((s) => s.id);
  assert.deepEqual(study, ["panel", "verse", "footnotes", "search"]);
  // The default keeps them.
  assert.ok(planTour({ available: all, view: "study" }).some((s) => s.id === "actions"));
});

test("the removed Greek search commands step is gone, and a reader who saw it is not offered a new tour for it (2026-11-02)", () => {
  assert.ok(!TOUR_STEPS.some((s) => s.id === "greek-commands"));
  // The Footnotes step (the Greek step's place) still comes after "This verse" and before the third part, in Chapter View only.
  const all = new Set(TOUR_STEPS.map((s) => s.id));
  const study = planTour({ available: all, view: "study" }).map((s) => s.id);
  assert.equal(study[study.indexOf("footnotes") + 1], "undo");
  // A reader who took the tour while the step existed has its id stored: it
  // is ignored as an unknown id, offers nothing, and is kept in their list.
  const stored = [...TOUR_STEPS.map((s) => s.id), "greek-commands"];
  const state = parseTourState(JSON.stringify(stored));
  assert.ok(!state.seen.includes("greek-commands"));
  assert.ok(state.list.includes("greek-commands"));
  assert.equal(tourOffer(JSON.stringify(stored)).kind, null);
});

test("each step knows its part and where the next part starts", () => {
  const steps = planTour({ available: new Set(TOUR_STEPS.map((s) => s.id)), view: "study" });
  const firstOfPart = (p) => steps.findIndex((s) => s.part === p);
  assert.equal(steps[0].partName, TOUR_PARTS[0]);
  assert.equal(steps[0].nextPart, firstOfPart(1));
  assert.equal(steps[firstOfPart(1)].nextPart, firstOfPart(2));
  assert.equal(steps.at(-1).nextPart, null, "the last part has nowhere to skip to");
  // Parts run in order, never interleaved.
  assert.deepEqual(steps.map((s) => s.part), [...steps.map((s) => s.part)].sort());
});

/* ── The Study Desk tour (E24) ── */

test("the Study Desk tour has its own steps, wording and parts", () => {
  const ids = DESK_TOUR_STEPS.map((s) => s.id);
  // Sheets and New sheet joined on 2026-11-08 (E59; BVJ: the tour should have a step about sheets),
  // and Collections and Adding to a collection on 2026-11-19 (D13, decision 22's second answer).
  // Featherboa's Phase 9b took out the cards whose subject went with the
  // tree of split panes: Stay here, New sheet's chooser, Add pane, and Layout.
  assert.deepEqual(ids, ["panes", "mine", "sync", "sheets", "collections", "collect", "title"]);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of DESK_TOUR_STEPS) {
    assert.ok(DESK_TOUR_PARTS[s.part], s.id);
    assert.ok(stepBody(s, null).length > 20, s.id);
    // Reader-facing prose: no em dashes, no straight quotes.
    for (const text of [s.title, s.more ?? "", ...Object.values(s.body)]) assert.doesNotMatch(text, /[—"']/, s.id);
    assert.ok(s.id !== "never" && !s.id.startsWith("later:") && !s.id.startsWith("offered"), s.id);
  }
  // Parts run in order, never interleaved.
  assert.deepEqual(DESK_TOUR_STEPS.map((s) => s.part), [...DESK_TOUR_STEPS.map((s) => s.part)].sort());
  // The wording BVJ chose for the third step (2026-11-02), kept where it is
  // still true; since Phase 9b the LIT is a tab, the tour opens one, and a
  // tab stops following by its More's switch (CT-12).
  assert.equal(DESK_TOUR_STEPS[2].title, "Reading in sync");
  assert.match(stepBody(DESK_TOUR_STEPS[2], null), /follow the LIT\. Move through the LIT, and they move with it\. With two LIT tabs open, they follow the one you moved in last\. Turn off “Follow reading” in a tab’s More, and it stays where it is\.$/);
});

test("the three tours share no step id, so each one's list means only its own", () => {
  const notebook = new Set(TOUR_STEPS.map((s) => s.id));
  for (const s of DESK_TOUR_STEPS) assert.ok(!notebook.has(s.id), s.id);
  // The Sheets tour (E63) joined them on 2026-11-09.
  const desk = new Set(DESK_TOUR_STEPS.map((s) => s.id));
  for (const s of SHEET_TOUR_STEPS) assert.ok(!notebook.has(s.id) && !desk.has(s.id), s.id);
});

test("the Study Desk tour has an address of its own, beside the notebook tour's", () => {
  assert.equal(DESK_TOUR_LINK, "/study/?desk-tour");
  assert.equal(TOUR_LINK, "/john-3/?desk-tour");
});

test("a reader of one tour is a first-time reader of the other", () => {
  const notebookDone = JSON.stringify(TOUR_STEPS.map((s) => s.id));
  // The notebook's list says nothing about the desk's steps, and the reverse.
  assert.equal(tourOffer(notebookDone, { steps: DESK_TOUR_STEPS }).kind, "first");
  const deskDone = JSON.stringify(DESK_TOUR_STEPS.map((s) => s.id));
  assert.equal(tourOffer(deskDone, { steps: DESK_TOUR_STEPS }).kind, null);
  assert.equal(tourOffer(deskDone).kind, "first");
  // Ids of the other tour are kept in the list but not counted as seen.
  const p = parseTourState(JSON.stringify(["actions", "panes"]), DESK_TOUR_STEPS);
  assert.deepEqual(p.seen, ["panes"]);
  assert.deepEqual(p.list, ["actions", "panes"]);
});

test("the Study Desk tour's offer follows the same markers: later, never, new steps", () => {
  const first = tourOffer(null, { today: "2026-11-02", steps: DESK_TOUR_STEPS });
  assert.equal(first.kind, "first");
  // "Remind me later" is written as soon as the offer is shown.
  const waiting = JSON.stringify(withLater(first.list, "2026-11-02"));
  assert.equal(tourOffer(waiting, { today: "2026-11-02", steps: DESK_TOUR_STEPS }).snoozed, true);
  // Without a day, the later marker isn't honored: the reader is still owed the tour.
  assert.equal(tourOffer(waiting, { steps: DESK_TOUR_STEPS }).kind, "first");
  assert.equal(tourOffer(waiting, { today: "2026-11-03", steps: DESK_TOUR_STEPS }).kind, "first");
  // "Don't show this again" ends the line and the offers of new steps.
  const never = JSON.stringify(withNever(first.list));
  assert.equal(tourOffer(never, { steps: DESK_TOUR_STEPS }).kind, null);
  // A later step is offered alone, once.
  const some = DESK_TOUR_STEPS.map((s) => s.id).slice(0, -1);
  const offer = tourOffer(JSON.stringify(some), { steps: DESK_TOUR_STEPS });
  assert.equal(offer.kind, "new");
  assert.deepEqual(offer.ids, ["title"]);
  assert.equal(tourOffer(JSON.stringify(withOffered(some, offer.ids)), { steps: DESK_TOUR_STEPS }).kind, null);
});

test("planning the Study tour numbers its steps, splits it in two parts and leaves out what can't be shown", () => {
  const all = new Set(DESK_TOUR_STEPS.map((s) => s.id));
  const plan = planTour({ available: all, steps: DESK_TOUR_STEPS, parts: DESK_TOUR_PARTS });
  assert.deepEqual(plan.map((s) => `${s.number} of ${s.of}`), Array.from({ length: 7 }, (_, i) => `${i + 1} of 7`));
  // Its parts name Study, never "the desk" (Phase 13; CT-16).
  assert.equal(plan[0].partName, "What’s in Study");
  assert.equal(plan[0].nextPart, 6);
  assert.equal(plan[6].partName, "Study’s commands");
  for (const name of DESK_TOUR_PARTS) assert.doesNotMatch(name, /\bdesk\b/i);
  assert.equal(plan.at(-1).nextPart, null);
  // Where the browser keeps no notebook, Notes and the two collection cards
  // (a collection is kept in the notebook) are left out.
  const bare = planTour({ available: all, canKeep: false, steps: DESK_TOUR_STEPS, parts: DESK_TOUR_PARTS });
  assert.deepEqual(bare.map((s) => s.id), ["panes", "sync", "sheets", "title"]);
  // A step the page says it can't show is left out.
  const cramped = new Set(all);
  cramped.delete("collect");
  assert.ok(!planTour({ available: cramped, steps: DESK_TOUR_STEPS, parts: DESK_TOUR_PARTS }).some((s) => s.id === "collect"));
});

test("Audit 7's wording: the desk tour's cards name what the page has now, and the notebook tour's first names Add to sheet", () => {
  const desk = (id) => DESK_TOUR_STEPS.find((s) => s.id === id);
  // TR7-5: the Sheets card links the Sheets tour, as My Notes links the notebook tour.
  assert.equal(desk("sheets").more, "See one made, printed, and presented: the Sheets tour");
  assert.ok(desk("mine").more);
  // TR7-1: seven templates since Audit 5, so no card lists them in full (the
  // chooser's own card went in Phase 9b, with the chooser on /desk).
  for (const s of DESK_TOUR_STEPS) assert.doesNotMatch(stepBody(s, null), /sermon preparation, a class session/, s.id);
  // TR7-2 and E68, since Phase 9c: the card names the title row first (its
  // fold, the pane count in place of Add pane and Layout, and Full screen,
  // E43), then the sidebar's foot (New…, a collection included, D13; Help,
  // with this tour), and where Print… went (SD-11).
  assert.match(stepBody(desk("title"), null), /^Under the header: “Fold sidebar,” Panes \(one, two, or three\), and Full screen\./);
  assert.match(stepBody(desk("title"), null), /“New…” starts a sheet or a collection/);
  assert.match(stepBody(desk("title"), null), /Help has the help page, this tour, and feedback/);
  assert.match(stepBody(desk("title"), null), /“Print…” in its LIT tab’s More\.$/);
  // E180: Study has no "My collections", nor any "My" since Featherboa.
  assert.doesNotMatch(stepBody(desk("title"), null), /\bMy\b/);
  // TR7-3: "Add to sheet…" in a chapter's verse menu (PR #520).
  assert.match(stepBody(TOUR_STEPS[0], "study"), /“Add to sheet…”/);
});

test("D13's tour cards: two in the Study Desk tour, offered as new to a reader who took it, and the other tours name collections", () => {
  const desk = (id) => DESK_TOUR_STEPS.find((s) => s.id === id);
  // A collection is kept in the notebook, so both are left out where the browser keeps none.
  assert.ok(desk("collections").notebook && desk("collect").notebook);
  assert.match(stepBody(desk("collections"), null), /Nothing is copied/);
  // A collection opens on its own page until Phase 9d draws it in Study: the
  // sidebar lists them, and New… at its foot starts one (Phase 9c).
  assert.match(stepBody(desk("collections"), null), /Collections, in the sidebar, lists your newest, and “New…” at its foot starts one\.$/);
  assert.equal(desk("collections").more, "More on the help page: How collections work");
  assert.match(stepBody(desk("collect"), null), /“Add to collection…”/);
  assert.match(stepBody(desk("collect"), null), /Nothing is added here\.$/);
  // A reader who took the nine-card tour (four of its cards gone since) is offered just these two.
  const nine = ["panes", "mine", "sync", "stay", "sheets", "title", "newsheet", "add", "layout"];
  const offer = tourOffer(JSON.stringify(nine), { steps: DESK_TOUR_STEPS });
  assert.equal(offer.kind, "new");
  assert.deepEqual(offer.ids, ["collections", "collect"]);
  // The other tours' cards name collections where they meet them, under their own ids.
  assert.match(stepBody(TOUR_STEPS.find((s) => s.id === "verse"), "study"), /the collections it’s in/);
  assert.match(stepBody(SHEET_TOUR_STEPS.find((s) => s.id === "words"), null), /or a whole collection at once/);
});

/* ── The feedback invitation (Phase 6) ── */

test("the feedback invitation names the stage and opens the contact form about the desk", () => {
  // "preview" while invited readers tested it; "beta" since Study opened to every
  // computer with Featherboa (Phase 14). The label comes off when the apps sync.
  assert.equal(DESK_STAGE, "beta", "the stage is this one constant");
  assert.equal(FEEDBACK_LABEL, `Send feedback on the ${DESK_STAGE}`);
  assert.ok(FEEDBACK_HREF.startsWith(CONTACT_HREF));
  assert.equal(new URL(FEEDBACK_HREF, "https://litbible.net").searchParams.get("about"), "study-desk");
});

/* ── The Sheets tour (E63) ── */

test("the Sheets tour has its own eight steps, wording and parts", () => {
  const ids = SHEET_TOUR_STEPS.map((s) => s.id);
  assert.deepEqual(ids, ["list", "templates", "parts", "passage", "blanks", "words", "print", "present"]);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(SHEET_TOUR_PARTS, ["Making a sheet", "Using a sheet"]);
  for (const s of SHEET_TOUR_STEPS) {
    assert.ok(SHEET_TOUR_PARTS[s.part], s.id);
    assert.ok(stepBody(s, null).length > 20, s.id);
    // Reader-facing prose: no em dashes, no straight quotes.
    for (const text of [s.title, s.more ?? "", ...Object.values(s.body)]) assert.doesNotMatch(text, /[—"']/, s.id);
    assert.ok(s.id !== "never" && !s.id.startsWith("later:") && !s.id.startsWith("offered"), s.id);
    // A sheet is a notebook record: no notebook, no tour.
    assert.equal(s.notebook, true, s.id);
    assert.equal(s.views, undefined, s.id);
  }
  // Parts run in order, never interleaved.
  assert.deepEqual(SHEET_TOUR_STEPS.map((s) => s.part), [...SHEET_TOUR_STEPS.map((s) => s.part)].sort());
});

test("the Sheets tour has one address, Study's, since it moved into Study (Phase 13, SH-40)", async () => {
  assert.equal(SHEET_TOUR_LINK, "/study/?sheet-tour");
  const rules = await import("../src/lib/desk-first-use.mjs");
  assert.equal("SHEET_TOUR_PAGE_LINK" in rules, false, "the Sheets page's own address went with its tour");
});

test("each Sheets tour step has one wording, Study's: the Sheets page's went with its list and editor (Phase 13)", () => {
  for (const s of SHEET_TOUR_STEPS) {
    assert.deepEqual(Object.keys(s.body), ["default"], s.id);
    for (const view of [null, "page", "desk", "study"]) assert.equal(stepBody(s, view), s.body.default, `${s.id}, ${view}`);
    // Study shows the tour in the list's own place: no pane is made for it,
    // and no card sends the reader to the Sheets page.
    assert.doesNotMatch(s.body.default, /A Sheets pane is shown here only for the tour|Sheets page/, s.id);
  }
});

test("the tours' keys are declared with their rules, and first-use.js hands on the same ones", async () => {
  assert.equal(TOUR_KEY, "lit-desk-tour");
  assert.equal(DESK_TOUR_KEY, "lit-desk-page-tour");
  assert.equal(SHEET_TOUR_KEY, "lit-desk-sheet-tour");
  const firstUse = await import("../src/scripts/desk/first-use.js");
  assert.equal(firstUse.TOUR_KEY, TOUR_KEY);
  assert.equal(firstUse.DESK_TOUR_KEY, DESK_TOUR_KEY);
  assert.equal(firstUse.SHEET_TOUR_KEY, SHEET_TOUR_KEY);
});

test("planning the Sheets tour numbers its eight steps in two parts, and with no notebook there is none", () => {
  const all = new Set(SHEET_TOUR_STEPS.map((s) => s.id));
  const plan = planTour({ available: all, steps: SHEET_TOUR_STEPS, parts: SHEET_TOUR_PARTS });
  assert.deepEqual(plan.map((s) => `${s.number} of ${s.of}`), Array.from({ length: 8 }, (_, i) => `${i + 1} of 8`));
  assert.equal(plan[0].partName, "Making a sheet");
  assert.equal(plan[0].nextPart, 6);
  assert.equal(plan[6].partName, "Using a sheet");
  assert.equal(plan.at(-1).nextPart, null);
  assert.deepEqual(planTour({ available: all, canKeep: false, steps: SHEET_TOUR_STEPS, parts: SHEET_TOUR_PARTS }), []);
});

test("the Sheets tour's offer is its own: a reader done with both other tours is a first-time reader of it", () => {
  const both = JSON.stringify([...TOUR_STEPS, ...DESK_TOUR_STEPS].map((s) => s.id));
  assert.equal(tourOffer(both, { steps: SHEET_TOUR_STEPS }).kind, "first");
  const done = JSON.stringify(SHEET_TOUR_STEPS.map((s) => s.id));
  assert.equal(tourOffer(done, { steps: SHEET_TOUR_STEPS }).kind, null);
  // And its list says nothing about theirs.
  assert.equal(tourOffer(done, { steps: DESK_TOUR_STEPS }).kind, "first");
  assert.equal(tourOffer(done).kind, "first");
});

test("the notebook tour was cut from 14 steps to 10 (BVJ, 2026-11-02), and retired ids offer nothing", () => {
  const study = planTour({ available: new Set(TOUR_STEPS.map((s) => s.id)), view: "study" }).map((s) => s.id);
  // "Pin a footnote" follows "This verse" (Audit 4, TR4-3; BVJ, 2026-11-07).
  assert.deepEqual(study, ["actions", "note", "margin", "panel", "verse", "pin", "footnotes", "undo", "search", "kept"]);
  assert.equal(TOUR_STEPS.find((s) => s.id === "pin").part, TOUR_STEPS.find((s) => s.id === "verse").part);
  // The menu step names what the cut steps taught; "Move as I read" is left
  // to the help page and the Edit bookmark form (Audit 4, TR4-2; BVJ, 2026-11-07).
  // Featherboa (BS-01): the four actions across the menu's top, by their names.
  assert.match(stepBody(TOUR_STEPS[0], "study"), /“Highlight,” “Note,” “Bookmark,” and “Copy”/);
  assert.doesNotMatch(stepBody(TOUR_STEPS[0], "study"), /My Notebook|Add a note/);
  assert.match(stepBody(TOUR_STEPS.find((s) => s.id === "note"), "study"), /^“Note” opens this\./);
  assert.doesNotMatch(stepBody(TOUR_STEPS[0], "study"), /Move as I read/);
  // A reader who took the 14-step tour has the retired ids stored: ignored, kept, and no "new" offer.
  const retired = ["highlight", "bookmark", "widths", "notebook-page"];
  const stored = [...TOUR_STEPS.map((s) => s.id), ...retired];
  const state = parseTourState(JSON.stringify(stored));
  for (const id of retired) assert.ok(!state.seen.includes(id) && state.list.includes(id), id);
  assert.equal(tourOffer(JSON.stringify(stored)).kind, null);
});
