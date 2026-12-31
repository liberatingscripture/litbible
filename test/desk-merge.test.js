// test/desk-merge.test.js
//
// src/lib/desk-merge.mjs: merging two copies of a reader's notebook. The
// vectors in test/fixtures/merge-vectors.json are shared with the two apps, so
// they carry the rules (a, b, c, the trash collapse, principle 6); the tests
// below them check the properties the rules add up to: the result doesn't
// depend on input order, merging twice writes nothing, and two copies merging
// into each other end alike.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { mergeRecords, mergeSets } from "../src/lib/desk-merge.mjs";
import { planWrite } from "../src/lib/desk-store-core.mjs";
import { tiebreak as serviceRowWins } from "../src/lib/desk-sync.mjs";

const vectors = JSON.parse(readFileSync(new URL("./fixtures/merge-vectors.json", import.meta.url), "utf8"));
const clone = (x) => JSON.parse(JSON.stringify(x));
/** The fields a case may carry. One the runner doesn't read fails, so a misspelled `service` can't pass as a case with no service. */
const CASE_FIELDS = new Set(["name", "rule", "now", "exported", "service", "skipped", "local", "incoming", "expect"]);
/**
 * A case's options: its `now`, the arriving copy's `exported` time when it
 * gives one, and, when the case names the side that holds the service's rows
 * (`service`, vectors version 17), the tiebreak the website's sync passes
 * (desk-sync.mjs): the service's row wins an exact tie. `incoming` is the
 * only side a service's rows arrive on, and any other value is refused, never
 * read as "no service."
 */
function opts(c) {
  const out = { now: c.now, ...(c.exported ? { exported: c.exported } : {}) };
  if (!("service" in c)) return out;
  if (c.service !== "incoming") throw new Error(`${c.name}: service is ${JSON.stringify(c.service)}, and "incoming" is the only side the service's rows arrive on`);
  return { ...out, tiebreak: serviceRowWins };
}

/** What the store holds once a plan has been committed. */
function apply(local, plan) {
  const gone = new Set(plan.remove);
  const held = new Map(local.filter((r) => !gone.has(r.id)).map((r) => [r.id, r]));
  for (const r of plan.put) held.set(r.id, r);
  return [...held.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** A fixed pseudo-random shuffle, so a failure can be repeated. */
function shuffled(items, seed) {
  const out = [...items];
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

test("the vectors are well formed", () => {
  assert.equal(vectors.version, 17);
  assert.ok(vectors.cases.length >= 15);
  const names = vectors.cases.map((c) => c.name);
  assert.equal(new Set(names).size, names.length, "case names are unique");
  for (const c of vectors.cases) {
    assert.ok(["a", "b", "c", "collapse", "keep", "clamp", "skip", "migrate"].includes(c.rule), `${c.name}: rule`);
    for (const field of Object.keys(c)) assert.ok(CASE_FIELDS.has(field), `${c.name}: "${field}" is not a field this runner reads`);
    if ("service" in c) assert.equal(c.service, "incoming", `${c.name}: service`);
    assert.deepEqual(
      c.expect.map((r) => r.id),
      c.expect.map((r) => r.id).sort(),
      `${c.name}: expect is sorted by id`,
    );
  }
});

for (const c of vectors.cases) {
  test(`vector ${c.name}: mergeSets`, () => {
    assert.deepEqual(mergeSets(clone(c.local), clone(c.incoming), opts(c)), c.expect);
  });

  test(`vector ${c.name}: mergeRecords`, () => {
    const local = clone(c.local);
    const plan = mergeRecords(local, clone(c.incoming), opts(c));
    assert.deepEqual(apply(local, plan), c.expect);
    assert.equal(plan.skipped.length, c.skipped ?? 0);
    for (const s of plan.skipped) assert.ok(typeof s.reason === "string" && s.reason.endsWith("."), `${c.name}: reason is a sentence`);
    // Only what is new or changed is put, and only what went is removed.
    const before = new Map(local.map((r) => [r.id, JSON.stringify(r)]));
    for (const r of plan.put) assert.notEqual(before.get(r.id), JSON.stringify(r), `${c.name}: ${r.id} is unchanged`);
    for (const id of plan.remove) assert.ok(before.has(id), `${c.name}: ${id} wasn't local`);
    // The store accepts it.
    assert.doesNotThrow(() => planWrite(plan), c.name);
  });

  test(`vector ${c.name}: input order doesn't matter`, () => {
    for (const seed of [1, 2, 3]) {
      const got = mergeSets(shuffled(clone(c.local), seed), shuffled(clone(c.incoming), seed + 10), opts(c));
      assert.deepEqual(got, c.expect);
    }
  });

  test(`vector ${c.name}: merging the same records again writes nothing`, () => {
    const merged = mergeSets(clone(c.local), clone(c.incoming), opts(c));
    const again = mergeRecords(merged, clone(c.incoming), opts(c));
    assert.deepEqual(again.put, []);
    assert.deepEqual(again.remove, []);
    const once = mergeRecords(clone(c.local), clone(c.incoming), opts(c));
    const next = mergeRecords(apply(clone(c.local), once), clone(c.incoming), opts(c));
    assert.deepEqual({ put: next.put, remove: next.remove }, { put: [], remove: [] });
  });
}

// Merging A into B and B into A end alike. The rules name three one-sided
// places: the local copy staying on an exact tie, clamping, and skipping, plus
// migrating, which is done to arriving records only.
const ONE_SIDED = new Set([
  "a-same-instant-written-two-ways-keeps-local",
  "a-exact-tie-keeps-local",
  "keep-older-trash-record-takes-its-deletedKind-from-what-it-holds",
  // Two copies of a collection whose editedAt ties: the local copy leads, as on rule a's exact tie (vectors version 10).
  "a-collection-the-same-verses-added-on-both-are-kept-once-a-tie-keeps-the-local-copy-s",
  // A highlight's member replaced on one copy, an add on the other: neither moves
  // editedAt, so they tie and the local copy's order leads (BDR, 2026-12-09).
  "a-collection-a-highlight-s-member-replaced-and-an-add-both-hold",
  "a-collection-a-highlight-s-member-replaced-and-an-add-both-hold-other-way",
  // Two copies of one trash record whose held copies tie: the local copy's stays (vectors version 17, the rule with no service).
  "collapse-one-trash-id-held-copies-that-tie-keep-the-local-copy-s",
]);
// A migrate case changes the shape of what arrives, never of what is local.
for (const c of vectors.cases) if (c.rule === "migrate") ONE_SIDED.add(c.name);
for (const c of vectors.cases.filter((c) => !["clamp", "skip"].includes(c.rule) && !ONE_SIDED.has(c.name))) {
  test(`vector ${c.name}: A into B equals B into A`, () => {
    const ab = mergeSets(clone(c.local), clone(c.incoming), opts(c));
    // Turned round, the service's rows are the local side, so the tiebreak turns with them.
    const back = c.service ? { ...opts(c), tiebreak: (l, i) => -serviceRowWins(i, l) } : opts(c);
    const ba = mergeSets(clone(c.incoming), clone(c.local), back);
    assert.deepEqual(ba, ab);
  });
}

test("copies that each saw the other's writes converge, three at a time", () => {
  // Three devices, each holding some of the same history; any order of meeting ends alike.
  const pool = vectors.cases
    .filter((c) => c.rule === "collapse" || c.rule === "b" || c.rule === "c")
    .map((c) => ({ now: c.now, records: [...c.local, ...c.incoming] }))
    .filter((p) => p.now === vectors.cases[0].now);
  for (const { records } of pool) {
    const one = records.filter((_, i) => i % 3 === 0);
    const two = records.filter((_, i) => i % 3 === 1);
    const three = records.filter((_, i) => i % 3 === 2);
    const now = vectors.cases[0].now;
    const m = (x, y) => mergeSets(clone(x), clone(y), { now });
    const left = m(m(one, two), three);
    const right = m(one, m(two, three));
    const other = m(three, m(two, one));
    assert.deepEqual(right, left);
    assert.deepEqual(other, left);
  }
});

/* ── Ties and the clock ──────────────────────────────────────────────── */

const note = (over = {}) => ({
  id: "n1", kind: "note", schema: 1, created: "2026-10-01T09:00:00.000Z", modified: "2026-10-10T09:00:00.000Z",
  client: "web/2026.10", contentVersion: "v20261012.1a2b3c4d", labels: [],
  bookKey: "john", chapter: 3, verse: 16, body: "x", marker: "note", ...over,
});
const NOW = "2026-10-12T12:00:00.000Z";

test("a tiebreak decides an exact tie: positive keeps local, negative takes incoming, zero keeps local", () => {
  const local = note({ body: "local" });
  const incoming = note({ body: "incoming" });
  const seen = [];
  const take = (v) => (l, i) => (seen.push([l.body, i.body]), v);
  assert.equal(mergeSets([local], [incoming], { now: NOW, tiebreak: take(1) })[0].body, "local");
  assert.equal(mergeSets([local], [incoming], { now: NOW, tiebreak: take(-1) })[0].body, "incoming");
  assert.equal(mergeSets([local], [incoming], { now: NOW, tiebreak: take(0) })[0].body, "local");
  assert.deepEqual(seen, [["local", "incoming"], ["local", "incoming"], ["local", "incoming"]]);
  const plan = mergeRecords([local], [incoming], { now: NOW, tiebreak: () => -1 });
  assert.deepEqual(plan.put.map((r) => r.body), ["incoming"]);
});

test("a tiebreak is not asked when one copy is newer", () => {
  const plan = mergeRecords([note({ modified: "2026-10-09T09:00:00.000Z" })], [note({ body: "newer" })], {
    now: NOW,
    tiebreak: () => assert.fail("asked"),
  });
  assert.equal(plan.put[0].body, "newer");
});

test("the tiebreak does not decide anything between a record and its trash", () => {
  const live = note({ modified: "2026-10-05T09:00:00.000Z" });
  const trash = {
    id: "t1", kind: "trash", schema: 1, created: "2026-10-05T09:00:00.000Z", modified: "2026-10-05T09:00:00.000Z",
    client: "web/2026.10", contentVersion: "v20261012.1a2b3c4d", labels: [],
    deletedId: "n1", deletedKind: "note", deletedAt: "2026-10-05T09:00:00.000Z", record: live,
  };
  const got = mergeSets([live], [trash], { now: NOW, tiebreak: () => 1 });
  assert.deepEqual(got, [trash]);
});

test("now defaults to the clock", () => {
  const future = new Date(Date.now() + 86_400_000 * 40).toISOString();
  const [kept] = mergeSets([], [note({ modified: future })]);
  assert.ok(Date.parse(kept.modified) <= Date.now());
  assert.ok(Date.parse(kept.modified) > Date.now() - 600_000);
});

test("a now that isn't a time is refused rather than clamping everything to nothing", () => {
  assert.throws(() => mergeSets([], [note()], { now: "later" }), /not a time/);
});

test("nothing in the inputs is changed", () => {
  const local = [note({ body: "a" })];
  const incoming = [note({ modified: "2099-01-01T00:00:00.000Z", body: "b" })];
  const before = JSON.stringify([local, incoming]);
  mergeRecords(local, incoming, { now: NOW });
  mergeSets(local, incoming, { now: NOW });
  assert.equal(JSON.stringify([local, incoming]), before);
});

test("an empty or missing side is fine", () => {
  assert.deepEqual(mergeSets([], []), []);
  assert.deepEqual(mergeSets(undefined, undefined), []);
  const plan = mergeRecords([note()], [], { now: NOW });
  assert.deepEqual({ put: plan.put, remove: plan.remove, skipped: plan.skipped }, { put: [], remove: [], skipped: [] });
});

test("a trash record already in the notebook is emptied when its 30 days pass, even with nothing arriving", () => {
  const trash = {
    id: "t1", kind: "trash", schema: 1, created: "2026-08-01T09:00:00.000Z", modified: "2026-08-01T09:00:00.000Z",
    client: "web/2026.10", contentVersion: "v20261012.1a2b3c4d", labels: [],
    deletedId: "n1", deletedKind: "note", deletedAt: "2026-08-01T09:00:00.000Z", record: note(),
  };
  const plan = mergeRecords([trash], [], { now: NOW });
  assert.equal(plan.put.length, 1);
  assert.ok(!("record" in plan.put[0]));
  assert.equal(plan.put[0].modified, trash.modified);
});

test("a removed trash record is named in remove, and so is a record that was deleted", () => {
  const live = note({ modified: "2026-10-08T09:00:00.000Z" });
  const trash = {
    id: "t1", kind: "trash", schema: 1, created: "2026-10-05T09:00:00.000Z", modified: "2026-10-05T09:00:00.000Z",
    client: "web/2026.10", contentVersion: "v20261012.1a2b3c4d", labels: [],
    deletedId: "n1", deletedKind: "note", deletedAt: "2026-10-05T09:00:00.000Z", record: note({ modified: "2026-10-03T09:00:00.000Z" }),
  };
  assert.deepEqual(mergeRecords([trash], [live], { now: NOW }).remove, ["t1"]);
  const early = note({ modified: "2026-10-04T09:00:00.000Z" });
  assert.deepEqual(mergeRecords([early], [trash], { now: NOW }).remove, ["n1"]);
});

/* ── A clock running ahead (BA4, BA12) ───────────────────────────────── */

const day = (n) => `2026-10-${String(n).padStart(2, "0")}T12:00:00.000Z`;
const fast = note({ modified: "2026-10-20T09:00:00.000Z", body: "from a clock eight days fast" });

test("a file from a fast clock, opened again after an edit here, leaves the edit (BA4)", () => {
  const first = mergeRecords([], [fast], { now: day(12) });
  assert.equal(first.put[0].modified, day(12));
  const edited = [{ ...first.put[0], modified: day(13), body: "edited here the next day" }];
  const again = mergeRecords(edited, [fast], { now: day(14) });
  assert.deepEqual({ put: again.put, remove: again.remove }, { put: [], remove: [] });
  assert.deepEqual(again.ahead.map((a) => a.written), [false]);
});

test("a file from a fast clock, opened again after a deletion here, doesn't bring the record back (BA4)", () => {
  const first = mergeRecords([], [fast], { now: day(12) });
  const trash = {
    id: "t1", kind: "trash", schema: 1, created: day(13), modified: day(13), client: "web/2026.10",
    contentVersion: "v20261012.1a2b3c4d", labels: [], deletedId: "n1", deletedKind: "note", deletedAt: day(13), record: first.put[0],
  };
  const again = mergeRecords([trash], [fast], { now: day(14) });
  assert.deepEqual({ put: again.put, remove: again.remove }, { put: [], remove: [] });
});

test("a deletion from a fast clock, opened again after an undo here, doesn't delete again (BA4)", () => {
  const trash = {
    id: "t1", kind: "trash", schema: 1, created: "2026-10-20T09:00:00.000Z", modified: "2026-10-20T09:00:00.000Z",
    client: "web/2026.10", contentVersion: "v20261012.1a2b3c4d", labels: [], deletedId: "n1", deletedKind: "note",
    deletedAt: "2026-10-20T09:00:00.000Z", record: note(),
  };
  // Nothing here for it, so the deletion is taken, at the cap.
  const first = mergeRecords([], [trash], { now: day(12) });
  assert.equal(first.put[0].deletedAt, day(12));
  // Undone here the next day: the note is back, newer than the deletion.
  const undone = [note({ modified: day(13), body: "back" })];
  const again = mergeRecords(undone, [trash], { now: day(14) });
  assert.deepEqual({ put: again.put, remove: again.remove }, { put: [], remove: [] });
});

test("an export file's own time caps its records, so opening it on any later day writes the same thing", () => {
  const exported = "2026-10-11T08:00:00.000Z";
  const late = note({ modified: "2026-10-11T09:00:00.000Z", body: "an hour after the file" });
  const a = mergeSets([], [late], { now: day(12), exported });
  const b = mergeSets([], [late], { now: day(20), exported });
  assert.deepEqual(a, b);
  assert.equal(a[0].modified, exported);
});

test("ahead lists every arriving record that ran past the cap, written or not, and nothing else", () => {
  const plan = mergeRecords([note({ id: "n2" })], [fast, note({ id: "n2", modified: "2099-01-01T00:00:00.000Z" }), note({ id: "n3" })], { now: day(12) });
  assert.deepEqual(
    plan.ahead.map((a) => [a.record.id, a.written]).sort(),
    [["n1", true], ["n2", false]],
  );
  // The record reported is the one that arrived, unclamped.
  assert.equal(plan.ahead.find((a) => a.record.id === "n2").record.modified, "2099-01-01T00:00:00.000Z");
});

test("an exported time that isn't a time is ignored, and now caps alone", () => {
  assert.equal(mergeSets([], [fast], { now: day(12), exported: "yesterday" })[0].modified, day(12));
});

/* ── Audit 2: DI-3, DI-8, DI-10, DI-12 ───────────────────────────────── */

import { editRecord as editForAudit2, restoreFromTrash as restoreForAudit2, trashRecord as trashForAudit2, createRecord as createForAudit2, validateRecord as validateForAudit2, MAX_NOTE_BODY } from "../src/lib/desk-records.mjs";

const A2 = { client: "web/test", contentVersion: "v20261005.5d2c847d" };
const A2_NOW = "2026-11-04T12:00:00.000Z";
const a2note = (body, modified, id = "00000000-0000-4000-8000-0000000000a1") => ({
  ...createForAudit2("note", { bookKey: "john", chapter: 3, verse: 16, body, marker: "note" }, { ...A2, now: "2026-11-01T00:00:00.000Z", id }),
  modified,
});

test("two copies of one trash id converge on the newer held words, whichever side is local (DI-3)", () => {
  const first = a2note("first words", "2026-11-01T00:00:00.000Z");
  const newest = a2note("my newest words", "2026-11-02T00:00:00.000Z");
  const deletedAt = "2026-11-03T00:00:00.000Z";
  // The same trash id and the same `modified`, holding different words: the tie that diverged for ever.
  const x = { ...trashForAudit2(first, { ...A2, now: deletedAt, id: "00000000-0000-4000-8000-0000000000b1" }), record: newest };
  const y = { ...trashForAudit2(first, { ...A2, now: deletedAt, id: "00000000-0000-4000-8000-0000000000b1" }) };
  const xIntoY = mergeSets([y], [x], { now: A2_NOW });
  const yIntoX = mergeSets([x], [y], { now: A2_NOW });
  assert.deepEqual(xIntoY, yIntoX);
  assert.equal(xIntoY.find((r) => r.kind === "trash").record.body, "my newest words");
});

test("an edit a few seconds ahead of this clock is not dropped as ahead (DI-8)", () => {
  const held = a2note("old", "2026-11-04T11:00:00.000Z");
  const edit = a2note("new", "2026-11-04T12:00:02.000Z");
  const out = mergeRecords([held], [edit], { now: A2_NOW });
  assert.equal(out.ahead.length, 0);
  assert.equal(out.put[0].body, "new");
  const far = a2note("new", "2026-11-04T13:00:00.000Z");
  assert.equal(mergeRecords([held], [far], { now: A2_NOW }).ahead.length, 1);
});

test("an edit always outranks the version it was made over, even on a clock running behind (DI-8)", () => {
  const record = a2note("x", "2026-11-04T12:00:00.000Z");
  const edited = editForAudit2(record, { body: "y" }, { now: "2026-11-04T11:59:58.000Z" });
  assert.equal(edited.modified, "2026-11-04T12:00:00.001Z");
  // The deletion steps past the record (.001), and the restore past the deletion (.002): DI3-1.
  const trash = trashForAudit2(record, { ...A2, now: "2026-11-04T12:00:00.000Z" });
  assert.equal(trash.deletedAt, "2026-11-04T12:00:00.001Z");
  const restored = restoreForAudit2(trash, { now: "2026-11-04T11:56:00.000Z" });
  assert.equal(restored.modified, "2026-11-04T12:00:00.002Z");
  // Past the five minutes of skew the stamp is the clock's own (DI8-1): a
  // version an hour ahead was made by a clock running ahead, which no step
  // past it could ever let heal.
  assert.equal(restoreForAudit2(trash, { now: "2026-11-04T11:00:00.000Z" }).modified, "2026-11-04T11:00:00.000Z");
});

test("a file's `exported` time with an offset caps in the format's own form (DI-12)", () => {
  const local = [];
  const ahead = a2note("later than the file", "2026-11-04T09:00:00.000Z");
  const out = mergeRecords(local, [ahead], { now: A2_NOW, exported: "2026-11-04T01:00:00+00:00" });
  assert.equal(out.put[0].modified, "2026-11-04T01:00:00.000Z");
  assert.deepEqual(validateForAudit2(out.put[0]), []);
});

test("a trash record holding a record with another id is skipped, and never restored (DI-10)", () => {
  const mine = a2note("mine", "2026-11-01T00:00:00.000Z");
  const other = a2note("other", "2026-11-01T00:00:00.000Z", "00000000-0000-4000-8000-0000000000c1");
  const bad = { ...trashForAudit2(other, { ...A2, now: "2026-11-02T00:00:00.000Z" }), record: { ...mine, body: "overwritten" } };
  const out = mergeRecords([mine], [bad], { now: A2_NOW });
  assert.equal(out.skipped.length, 1);
  assert.deepEqual(out.put, []);
  assert.equal(restoreForAudit2(bad), null);
});

test("DI3-1: a deletion or a restore made on the slower of two clocks survives the merge, both ways", () => {
  // The phone runs three minutes fast (within CLOCK_TOLERANCE_MS). Case 1:
  // the phone edits X, the desktop deletes it a minute later by its own clock.
  const x = a2note("x", "2026-11-04T12:00:00.000Z");
  const phoneEdit = editForAudit2(x, { body: "phone's edit" }, { now: "2026-11-04T12:03:00.000Z", client: "ios/2.1" });
  let desktop = mergeSets([x], [phoneEdit], { now: "2026-11-04T12:00:30.000Z" });
  assert.equal(desktop[0].body, "phone's edit");
  const deletion = trashForAudit2(desktop[0], { ...A2, now: "2026-11-04T12:01:00.000Z", id: "00000000-0000-4000-8000-0000000000d1" });
  desktop = [deletion];
  let phone = [phoneEdit];
  const meet = (now) => {
    phone = mergeSets(phone, desktop, { now });
    desktop = mergeSets(desktop, phone, { now });
  };
  meet("2026-11-04T12:05:00.000Z");
  for (const side of [phone, desktop]) {
    assert.deepEqual(side.map((r) => r.kind), ["trash"], "the deletion stands on both devices");
  }
  // Case 2: the phone deletes Y; the desktop restores it from the Trash a
  // minute later by its clock, two minutes before the deletion by the phone's.
  const y = a2note("y", "2026-11-04T12:00:00.000Z", "00000000-0000-4000-8000-0000000000a2");
  const phoneDelete = trashForAudit2(y, { ...A2, now: "2026-11-04T12:03:00.000Z", id: "00000000-0000-4000-8000-0000000000d2" });
  desktop = mergeSets([y], [phoneDelete], { now: "2026-11-04T12:00:30.000Z" });
  assert.deepEqual(desktop.map((r) => r.kind), ["trash"]);
  desktop = [restoreForAudit2(desktop[0], { now: "2026-11-04T12:01:00.000Z", client: "web/test" })];
  phone = [phoneDelete];
  meet("2026-11-04T12:05:00.000Z");
  for (const side of [phone, desktop]) {
    assert.deepEqual(side.map((r) => [r.kind, r.id]), [["note", y.id]], "the restore stands on both devices");
  }
});

test("a note's words have a limit (SEC-6)", () => {
  const big = a2note("x".repeat(MAX_NOTE_BODY + 1), "2026-11-01T00:00:00.000Z");
  assert.match(validateForAudit2(big).join(";"), /too long/);
  assert.deepEqual(validateForAudit2(a2note("x".repeat(MAX_NOTE_BODY), "2026-11-01T00:00:00.000Z")), []);
});

test("three devices that create, edit, delete, restore and swap copies end with one notebook (DI-3, property)", () => {
  let seed = 20261104;
  const rnd = (n) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed % n;
  };
  const BASE = Date.parse("2026-11-01T00:00:00.000Z");
  const iso = (tick) => new Date(BASE + tick * 1000).toISOString();
  const sameSet = (p, q) => JSON.stringify(p) === JSON.stringify(q);

  for (let history = 0; history < 4000; history++) {
    let tick = 0;
    const devices = [[], [], []];
    let ids = 0;
    for (let step = 0; step < 24; step++) {
      tick++;
      const d = rnd(3);
      const mine = devices[d];
      const live = mine.filter((r) => r.kind === "note");
      const trashed = mine.filter((r) => r.kind === "trash" && r.record);
      const op = rnd(5);
      if (op === 0 || (!live.length && !trashed.length)) {
        const id = `00000000-0000-4000-8000-${String(++ids).padStart(12, "0")}`;
        mine.push(a2note(`words ${tick}`, iso(tick), id));
      } else if (op === 1 && live.length) {
        const r = live[rnd(live.length)];
        mine.splice(mine.indexOf(r), 1, editForAudit2(r, { body: `edit ${tick}` }, { now: iso(tick) }));
      } else if (op === 2 && live.length) {
        const r = live[rnd(live.length)];
        mine.splice(mine.indexOf(r), 1, trashForAudit2(r, { ...A2, now: iso(tick), id: `00000000-0000-4000-8000-b${String(++ids).padStart(11, "0")}` }));
      } else if (op === 3 && trashed.length) {
        const t = trashed[rnd(trashed.length)];
        mine.splice(mine.indexOf(t), 1);
        mine.push(restoreForAudit2(t, { now: iso(tick) }));
      } else {
        const e = rnd(3);
        if (e !== d) {
          devices[d] = mergeSets(devices[d], devices[e], { now: iso(tick) });
          devices[e] = mergeSets(devices[e], devices[d], { now: iso(tick) });
        }
      }
    }
    // Everyone swaps with everyone until nothing changes.
    for (let round = 0; round < 4; round++) {
      for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) if (i !== j) devices[i] = mergeSets(devices[i], devices[j], { now: iso(tick + 1) });
    }
    const [x, y, z] = devices.map((s) => [...s].sort((p, q) => (p.id < q.id ? -1 : 1)));
    assert.ok(sameSet(x, y) && sameSet(y, z), `history ${history} ended with different notebooks`);
  }
});

/* ── A bookmark's place and its other fields merge apart (audit 3 DI3-3; vectors version 5) ─ */

const a2bookmark = (id, now, extra = {}) =>
  createForAudit2("bookmark", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, name: "Advent", follow: true, ...extra }, { ...A2, now, id });

test("DI3-3: a rename on the phone survives the desktop's later move, through the real writes", () => {
  const b = a2bookmark("00000000-0000-4000-8000-0000000000c1", "2026-11-04T11:00:00.000Z");
  const phone = editForAudit2(b, { name: "Advent, week 2" }, { now: "2026-11-04T12:00:00.000Z", client: "ios/2.1" });
  const desktop = editForAudit2(b, { verse: 14, endVerse: 14 }, { now: "2026-11-04T12:00:02.000Z" });
  for (const [x, y] of [[phone, desktop], [desktop, phone]]) {
    const [m] = mergeSets([x], [y], { now: A2_NOW });
    assert.equal(m.name, "Advent, week 2");
    assert.equal(m.follow, true);
    assert.equal(m.verse, 14);
    assert.equal(m.modified, desktop.modified);
    assert.equal(m.editedAt, phone.editedAt);
    assert.equal(m.placedAt, desktop.placedAt);
    assert.equal(m.client, desktop.client);
    // Merged again, nothing changes.
    assert.deepEqual(mergeRecords([m], [phone, desktop], { now: A2_NOW }), { put: [], remove: [], skipped: [], ahead: [] });
  }
});

/* ── A bookmark that stayed put is a saved passage on both sides (E324; vectors version 16) ─ */

test("E324: a bookmark that stayed put, stored here in its old shape, meets the saved passage another device read it as", () => {
  const old = a2bookmark("00000000-0000-4000-8000-0000000000c2", "2026-12-01T09:00:00.000Z", { follow: undefined, label: "Comfort", labels: ["l1"] });
  delete old.follow;
  const { follow: _f, from: _from, placedAt: _p, editedAt: _e, label: _l, ...rest } = old;
  const theirs = { ...rest, kind: "savedPassage", labels: ["l1", "l2"], modified: "2026-12-05T09:00:00.000Z", client: "ios/2.3" };
  const plan = mergeRecords([old], [theirs], { now: "2026-12-12T12:00:00.000Z" });
  assert.deepEqual(plan.skipped, [], "one id, one kind: nothing is skipped");
  assert.deepEqual(plan.put, [theirs]);
  // The other way round: the old shape arriving loses to the newer saved passage here, and nothing is written.
  assert.deepEqual(mergeRecords([theirs], [old], { now: "2026-12-12T12:00:00.000Z" }), { put: [], remove: [], skipped: [], ahead: [] });
});

test("E324: a record merged in today's shape alone is not written back for it (rule 5)", () => {
  const old = a2bookmark("00000000-0000-4000-8000-0000000000c3", "2026-12-01T09:00:00.000Z", { label: "Sermon prep" });
  delete old.name;
  const note = createForAudit2("note", { bookKey: "john", chapter: 3, verse: 16, body: "x", marker: "note" }, { ...A2, now: "2026-12-02T09:00:00.000Z", id: "00000000-0000-4000-8000-0000000000c4" });
  const plan = mergeRecords([old], [note], { now: "2026-12-12T12:00:00.000Z" });
  assert.deepEqual(plan.put, [note], "the old bookmark is read with its name, and not written for that");
  assert.equal(mergeSets([old], [note], { now: "2026-12-12T12:00:00.000Z" }).find((r) => r.id === old.id).name, "Sermon prep");
});

test("DI3-3: three devices that rename, move, delete and restore bookmarks and swap copies end with one notebook (property)", () => {
  let seed = 20261107;
  const rnd = (n) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed % n;
  };
  const BASE = Date.parse("2026-11-01T00:00:00.000Z");
  const iso = (tick) => new Date(BASE + tick * 1000).toISOString();
  const sameSet = (p, q) => JSON.stringify(p) === JSON.stringify(q);
  for (let history = 0; history < 2000; history++) {
    let tick = 0;
    const devices = [[], [], []];
    let ids = 0;
    for (let step = 0; step < 24; step++) {
      tick++;
      const d = rnd(3);
      const mine = devices[d];
      const live = mine.filter((r) => r.kind === "bookmark");
      const trashed = mine.filter((r) => r.kind === "trash" && r.record);
      const op = rnd(7);
      if (op === 0 || (!live.length && !trashed.length)) {
        const id = `00000000-0000-4000-8000-${String(++ids).padStart(12, "0")}`;
        const verse = 1 + rnd(30);
        const made = a2bookmark(id, iso(tick), { verse, endVerse: verse });
        // Now and then an app's copy, with no stamps, which merges whole.
        if (rnd(4) === 0) {
          delete made.placedAt;
          delete made.editedAt;
        }
        mine.push(made);
      } else if (op === 1 && live.length) {
        const r = live[rnd(live.length)];
        mine.splice(mine.indexOf(r), 1, editForAudit2(r, { name: `name ${tick}` }, { now: iso(tick) }));
      } else if (op === 2 && live.length) {
        const r = live[rnd(live.length)];
        const verse = 1 + rnd(30);
        mine.splice(mine.indexOf(r), 1, editForAudit2(r, { verse, endVerse: verse }, { now: iso(tick) }));
      } else if (op === 3 && live.length) {
        const r = live[rnd(live.length)];
        // Since E324 every bookmark moves: a second rename, as a reader names one after placing it.
        mine.splice(mine.indexOf(r), 1, editForAudit2(r, { name: `Bookmark ${tick}` }, { now: iso(tick) }));
      } else if (op === 4 && live.length) {
        const r = live[rnd(live.length)];
        mine.splice(mine.indexOf(r), 1, trashForAudit2(r, { ...A2, now: iso(tick), id: `00000000-0000-4000-8000-b${String(++ids).padStart(11, "0")}` }));
      } else if (op === 5 && trashed.length) {
        const t = trashed[rnd(trashed.length)];
        mine.splice(mine.indexOf(t), 1);
        mine.push(restoreForAudit2(t, { now: iso(tick) }));
      } else {
        const e = rnd(3);
        if (e !== d) {
          devices[d] = mergeSets(devices[d], devices[e], { now: iso(tick) });
          devices[e] = mergeSets(devices[e], devices[d], { now: iso(tick) });
        }
      }
    }
    for (let round = 0; round < 4; round++) {
      for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) if (i !== j) devices[i] = mergeSets(devices[i], devices[j], { now: iso(tick + 1) });
    }
    const [x, y, z] = devices.map((s) => [...s].sort((p, q) => (p.id < q.id ? -1 : 1)));
    assert.ok(sameSet(x, y) && sameSet(y, z), `history ${history} ended with different notebooks`);
    for (const s of [x, y, z]) for (const r of s) if (r.kind === "bookmark") assert.deepEqual(validateForAudit2(r), [], `history ${history}: ${r.id}`);
  }
});

/* ── Two devices whose clocks differ (step 4d; vectors version 9) ─────── */

// Under end-to-end encryption a record's seal covers its times, so the service
// can't change one and caps nothing: each device caps what it receives against its own clock
// (STUDY-DESK-ENCRYPTION.md, "A record on the service"). BVJ's yes to that
// (2026-11-23) came with this test: two devices whose clocks differ must
// still agree on which edit wins. They do at once when the clocks are within
// CLOCK_TOLERANCE_MS of each other, and, when one runs further ahead, once
// the slower clock has reached the faster one's stamps.

import { CLOCK_TOLERANCE_MS } from "../src/lib/desk-merge.mjs";

const vectorNamed = (name) => vectors.cases.find((c) => c.name === name) ?? assert.fail(`no vector named ${name}`);

test("4d: the three-minute vectors are one pair of edits, merged on each device at its own clock, ending alike", () => {
  const slower = vectorNamed("a-clocks-three-minutes-apart-the-slower-device-takes-the-later-stamp");
  const faster = vectorNamed("a-clocks-three-minutes-apart-the-faster-device-keeps-the-later-stamp");
  assert.deepEqual(slower.local, faster.incoming);
  assert.deepEqual(slower.incoming, faster.local);
  assert.equal(Date.parse(faster.now) - Date.parse(slower.now), 3 * 60_000, "the same moment, by two clocks");
  assert.ok(Date.parse(faster.now) - Date.parse(slower.now) <= CLOCK_TOLERANCE_MS);
  assert.deepEqual(slower.expect, faster.expect, "both devices hold the same record");
  // The edit that wins carries the later stamp, and was not clamped on the device behind.
  assert.deepEqual(slower.expect, slower.incoming);
  assert.ok(Date.parse(slower.incoming[0].modified) > Date.parse(slower.now), "its stamp is ahead of the slower device's clock");
});

test("4d: the two-hour vectors differ while the edit is ahead, and end alike once the slower clock arrives", () => {
  const waits = vectorNamed("clamp-clocks-two-hours-apart-the-slower-device-waits");
  const faster = vectorNamed("a-clocks-two-hours-apart-the-faster-device-keeps-its-own");
  const takes = vectorNamed("a-clocks-two-hours-apart-the-slower-device-takes-it-once-its-clock-arrives");
  assert.deepEqual(waits.local, faster.incoming);
  assert.deepEqual(waits.incoming, faster.local);
  assert.equal(Date.parse(faster.now) - Date.parse(waits.now), 2 * 3_600_000, "the same moment, by two clocks");
  assert.notDeepEqual(waits.expect, faster.expect, "meanwhile each device holds its own edit");
  // The slower device judges the same record again later; nothing but its clock has changed.
  assert.deepEqual(takes.local, waits.local);
  assert.deepEqual(takes.incoming, waits.incoming);
  assert.ok(Date.parse(takes.now) > Date.parse(waits.now));
  assert.ok(Date.parse(takes.incoming[0].modified) <= Date.parse(takes.now) + CLOCK_TOLERANCE_MS);
  assert.deepEqual(takes.expect, faster.expect, "and then both devices hold the same record");
  // While it waits, the slower device writes nothing and reports the record as ahead, so its sync can keep its cursor behind it.
  const plan = mergeRecords(clone(waits.local), clone(waits.incoming), { now: waits.now });
  assert.deepEqual({ put: plan.put, remove: plan.remove }, { put: [], remove: [] });
  assert.deepEqual(plan.ahead.map((a) => [a.record.id, a.written]), [[waits.incoming[0].id, false]]);
});

test("4d: through the real writes, two devices three minutes apart agree at once, whichever syncs first", () => {
  const base = a2note("as both devices hold it", "2026-11-24T11:00:00.000Z");
  // True noon: the phone, three minutes fast, edits. Two minutes later the desktop edits.
  const phoneEdit = editForAudit2(base, { body: "the phone's edit" }, { now: "2026-11-24T12:03:00.000Z", client: "ios/3.2.0" });
  const desktopEdit = editForAudit2(base, { body: "the desktop's edit" }, { now: "2026-11-24T12:02:00.000Z", client: "web/test" });
  // They exchange copies at true 12:02:30, each judging by its own clock.
  const desktopNow = "2026-11-24T12:02:30.000Z";
  const phoneNow = "2026-11-24T12:05:30.000Z";
  const onDesktop = mergeSets([desktopEdit], [phoneEdit], { now: desktopNow });
  const onPhone = mergeSets([phoneEdit], [desktopEdit], { now: phoneNow });
  assert.deepEqual(onDesktop, onPhone);
  assert.equal(onDesktop[0].body, "the phone's edit", "the later stamp, though the desktop's edit was made later");
  assert.equal(onDesktop[0].modified, phoneEdit.modified, "kept as stamped, not clamped");
  // The next edit, on the slower clock, steps past the stamp it replaces, so it wins on both.
  const next = editForAudit2(onDesktop[0], { body: "the desktop's second edit" }, { now: "2026-11-24T12:02:40.000Z", client: "web/test" });
  assert.equal(next.modified, "2026-11-24T12:03:00.001Z");
  assert.deepEqual(mergeSets(onPhone, [next], { now: "2026-11-24T12:05:45.000Z" }), [next]);
  assert.deepEqual(mergeSets([next], onPhone, { now: "2026-11-24T12:02:45.000Z" }), [next]);
});

test("4d: a clock two hours fast wins once the slower clock reaches its stamp, even over an edit made meanwhile", () => {
  const base = a2note("as both devices hold it", "2026-11-24T11:00:00.000Z");
  const phoneEdit = editForAudit2(base, { body: "the phone's edit" }, { now: "2026-11-24T14:00:00.000Z", client: "ios/3.2.0" });
  const desktopEdit = editForAudit2(base, { body: "the desktop's edit" }, { now: "2026-11-24T12:01:00.000Z", client: "web/test" });
  // True 12:02: each keeps its own. The desktop drops the phone's edit as ahead; the phone holds the later stamp.
  let desktop = mergeSets([desktopEdit], [phoneEdit], { now: "2026-11-24T12:02:00.000Z" });
  let phone = mergeSets([phoneEdit], [desktopEdit], { now: "2026-11-24T14:02:00.000Z" });
  assert.equal(desktop[0].body, "the desktop's edit");
  assert.equal(phone[0].body, "the phone's edit");
  // True 12:30: the desktop edits again. Its stamp is its own clock's: it never held the version from 14:00.
  desktop = [editForAudit2(desktop[0], { body: "the desktop's second edit" }, { now: "2026-11-24T12:30:00.000Z", client: "web/test" })];
  assert.equal(desktop[0].modified, "2026-11-24T12:30:00.000Z");
  phone = mergeSets(phone, desktop, { now: "2026-11-24T14:31:00.000Z" });
  assert.equal(phone[0].body, "the phone's edit", "the phone still holds the later stamp");
  // True 13:56: the phone's stamp is within the five minutes of the desktop's clock, and rule a decides.
  desktop = mergeSets(desktop, phone, { now: "2026-11-24T13:56:00.000Z" });
  phone = mergeSets(phone, desktop, { now: "2026-11-24T15:56:00.000Z" });
  assert.deepEqual(desktop, phone);
  assert.equal(desktop[0].body, "the phone's edit");
});

// What the tests above don't need and the next ones do. An edit steps 1 ms
// past the version it replaces, so two devices that are both behind a third
// device's stamp, and each edit the version it stamped, write the SAME
// `modified`: an exact tie, which stops being a rarity once clocks differ.
// The format settles a tie by the store's revision, and keeps the local copy
// where there is none (rule a), so without one the two never agree. A sync
// must pass its revision as `tiebreak` (step 4g).

/** A record's JSON with its keys sorted, so two copies compare by what they hold. */
const sortedJson = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((n) => [n, x[n]])) : x));

/** Stands in for a store's revision order: any order of two copies that every device agrees on. */
const agreedOrder = (local, incoming) => {
  const [l, i] = [sortedJson(local), sortedJson(incoming)];
  return l < i ? 1 : l > i ? -1 : 0;
};

test("4d: two devices behind a third's stamp tie when each edits it, and only a tiebreak they share settles it", () => {
  const base = a2note("as all three hold it", "2026-11-24T11:00:00.000Z");
  // The phone, three minutes fast, edits at true noon. The desktop and the tablet both take that edit.
  const phoneEdit = editForAudit2(base, { body: "the phone's edit" }, { now: "2026-11-24T12:03:00.000Z", client: "ios/3.2.0" });
  // Each then edits it, at different moments by clocks that are right: both stamps step 1 ms past the phone's.
  const desktopEdit = editForAudit2(phoneEdit, { body: "the desktop's edit" }, { now: "2026-11-24T12:01:00.000Z", client: "web/test" });
  const tabletEdit = editForAudit2(phoneEdit, { body: "the tablet's edit" }, { now: "2026-11-24T12:02:00.000Z", client: "android/2.4.1" });
  assert.equal(desktopEdit.modified, "2026-11-24T12:03:00.001Z");
  assert.equal(tabletEdit.modified, desktopEdit.modified);
  const now = "2026-11-24T12:02:30.000Z";
  // With no store revision, each keeps its own (rule a), and they stay apart however often they meet.
  assert.equal(mergeSets([desktopEdit], [tabletEdit], { now })[0].body, "the desktop's edit");
  assert.equal(mergeSets([tabletEdit], [desktopEdit], { now })[0].body, "the tablet's edit");
  // With an order both agree on, as a service's revision is, they hold one record.
  const onDesktop = mergeSets([desktopEdit], [tabletEdit], { now, tiebreak: agreedOrder });
  const onTablet = mergeSets([tabletEdit], [desktopEdit], { now, tiebreak: agreedOrder });
  assert.deepEqual(onDesktop, onTablet);
});

/**
 * Three devices, each with its own clock (`offsets`, in ms from true time),
 * that create, edit, delete, restore and swap copies, every stamp and every
 * merge by the acting device's own clock and with `tiebreak`; then everyone
 * swaps with everyone `settle` seconds after the last step. Null when all
 * three end alike in every history, else the first history that didn't.
 */
function clocksDiverge(seed0, offsets, settle, histories, tiebreak) {
  let seed = seed0;
  const rnd = (n) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed % n;
  };
  const BASE = Date.parse("2026-11-01T00:00:00.000Z");
  const at = (tick, d) => new Date(BASE + tick * 1000 + offsets[d]).toISOString();
  const sameSet = (p, q) => JSON.stringify(p) === JSON.stringify(q);
  for (let history = 0; history < histories; history++) {
    let tick = 0;
    const devices = [[], [], []];
    let ids = 0;
    for (let step = 0; step < 24; step++) {
      tick++;
      const d = rnd(3);
      const mine = devices[d];
      const live = mine.filter((r) => r.kind === "note");
      const trashed = mine.filter((r) => r.kind === "trash" && r.record);
      const op = rnd(5);
      if (op === 0 || (!live.length && !trashed.length)) {
        const id = `00000000-0000-4000-8000-${String(++ids).padStart(12, "0")}`;
        mine.push(a2note(`words ${tick}`, at(tick, d), id));
      } else if (op === 1 && live.length) {
        const r = live[rnd(live.length)];
        mine.splice(mine.indexOf(r), 1, editForAudit2(r, { body: `edit ${tick}` }, { now: at(tick, d) }));
      } else if (op === 2 && live.length) {
        const r = live[rnd(live.length)];
        mine.splice(mine.indexOf(r), 1, trashForAudit2(r, { ...A2, now: at(tick, d), id: `00000000-0000-4000-8000-b${String(++ids).padStart(11, "0")}` }));
      } else if (op === 3 && trashed.length) {
        const t = trashed[rnd(trashed.length)];
        mine.splice(mine.indexOf(t), 1);
        mine.push(restoreForAudit2(t, { now: at(tick, d) }));
      } else {
        const e = rnd(3);
        if (e !== d) {
          devices[d] = mergeSets(devices[d], devices[e], { now: at(tick, d), tiebreak });
          devices[e] = mergeSets(devices[e], devices[d], { now: at(tick, e), tiebreak });
        }
      }
    }
    for (let round = 0; round < 4; round++) {
      for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) if (i !== j) devices[i] = mergeSets(devices[i], devices[j], { now: at(tick + settle, i), tiebreak });
    }
    const [x, y, z] = devices.map((s) => [...s].sort((p, q) => (p.id < q.id ? -1 : 1)));
    if (!(sameSet(x, y) && sameSet(y, z))) return { history, devices: [x, y, z] };
  }
  return null;
}

// Two minutes slow, right, and two and a half fast: every pair within CLOCK_TOLERANCE_MS.
const MINUTES_APART = [-120_000, 0, 150_000];

test("4d: three devices whose clocks are minutes apart, each merging by its own clock, end with one notebook (property)", () => {
  const failed = clocksDiverge(20261124, MINUTES_APART, 1, 3000, agreedOrder);
  assert.equal(failed, null, failed ? `history ${failed.history} ended with different notebooks` : "");
});

test("4d: the same three devices, with no tiebreak they share, do not all end alike", () => {
  // Not a rule to keep: it pins why the test above passes one. If this ever
  // fails, ties between edits are settled without a store's help, and the
  // comment above `agreedOrder` and the format's "Clocks" need the news.
  assert.notEqual(clocksDiverge(20261124, MINUTES_APART, 1, 50), null);
});

test("4d: with one clock two hours fast, three devices end with one notebook once the slower clocks have passed its stamps (property)", () => {
  // The settling swaps happen two hours and ten minutes on, each device still on its own clock.
  const failed = clocksDiverge(20261125, [0, -60_000, 7_200_000], 7_800, 3000, agreedOrder);
  assert.equal(failed, null, failed ? `history ${failed.history} ended with different notebooks` : "");
});

test("4d: three clocks hours apart end with one notebook too, once the slowest has passed the fastest's stamps (property)", () => {
  // An hour slow, right, and two hours fast; settled three hours and a few minutes on.
  const failed = clocksDiverge(99, [-3_600_000, 0, 7_200_000], 11_000, 2000, agreedOrder);
  assert.equal(failed, null, failed ? `history ${failed.history} ended with different notebooks` : "");
});

/* ── The service's row wins an exact tie (vectors version 17) ─────────── */

// Under sync, when a device's copy and the row the service holds for one
// record tie exactly, the service's row wins (BDR, 2026-11-29; BVJ,
// 2026-11-30; STUDY-DESK-FORMAT.md, "Clocks"). A vector says which side holds
// the service's rows (`service: "incoming"`), and `opts` turns that into the
// tiebreak the website's sync passes, so these cases run against the
// connector's own rule (SERVICE_WINS_TIE, desk-sync.mjs).

test("v17: a case's `service` is read or refused, never passed over", () => {
  const c = { name: "a case", now: NOW };
  assert.equal(opts(c).tiebreak, undefined, "no service: no tiebreak, and the local copy stays");
  assert.ok(opts({ ...c, service: "incoming" }).tiebreak({}, {}) < 0, "the incoming copy is the service's row, and wins");
  for (const misread of ["local", "Incoming", "", true, null]) {
    assert.throws(() => opts({ ...c, service: misread }), /service/, `service: ${JSON.stringify(misread)}`);
  }
});

// The sync cases no tie decides: a device's own row coming back, a later
// stamp, and the two places the rule stops (rule b's equal times; two trash
// records for one deletion). Every other sync case must give another answer
// when the service's row doesn't win, or its `service` is decoration and a
// client that never reads the field passes.
const SETTLED_WITHOUT_THE_TIE = new Set([
  "a-sync-the-device-the-service-s-row-came-from-keeps-it",
  "a-sync-three-clocks-the-phone-takes-the-later-stamp",
  "a-sync-three-clocks-the-desktop-keeps-the-row-it-pushed",
  "b-sync-equal-times-the-deletion-stands-though-the-edit-is-the-service-s-row",
  "collapse-sync-equal-deletion-times-the-lower-id-survives-though-the-other-is-the-service-s-row",
]);

test("v17: every case that names the service's rows needs them to win, but the ones no tie decides", () => {
  const sync = vectors.cases.filter((c) => "service" in c);
  assert.equal(sync.length, 12);
  for (const name of SETTLED_WITHOUT_THE_TIE) assert.ok(sync.some((c) => c.name === name), `${name} is not a sync case`);
  for (const c of sync) {
    const { tiebreak: _serviceRowWins, ...withNoService } = opts(c);
    const got = mergeSets(clone(c.local), clone(c.incoming), withNoService);
    if (SETTLED_WITHOUT_THE_TIE.has(c.name)) assert.deepEqual(got, c.expect, `${c.name}: a tie decides it after all`);
    else assert.notDeepEqual(got, c.expect, `${c.name} passes without the service's row winning`);
  }
});

test("v17: the plain tie is one pair of edits, and whichever the service took first is what both devices hold", () => {
  const takes = vectorNamed("a-sync-an-exact-tie-goes-to-the-service-s-row");
  const keeps = vectorNamed("a-sync-the-device-the-service-s-row-came-from-keeps-it");
  const otherWay = vectorNamed("a-sync-an-exact-tie-goes-to-the-service-s-row-other-way");
  assert.equal(takes.local[0].modified, takes.incoming[0].modified, "an exact tie");
  assert.notDeepEqual(takes.local, takes.incoming);
  // One row on the service, merged on each of the two devices.
  assert.deepEqual(keeps.incoming, takes.incoming);
  assert.deepEqual(keeps.local, takes.incoming, "the device the row came from");
  assert.deepEqual(takes.expect, takes.incoming);
  assert.deepEqual(keeps.expect, takes.expect, "both devices hold the same record");
  // The same two edits with the other one pushed first: the other edit stands. No rule that reads the copies passes both.
  assert.deepEqual(otherWay.local, takes.incoming);
  assert.deepEqual(otherWay.incoming, takes.local);
  assert.deepEqual(otherWay.expect, takes.local);
  // With no service each device keeps its own (`a-exact-tie-keeps-local`), and they never agree.
  assert.deepEqual(mergeSets(clone(takes.local), clone(takes.incoming), { now: takes.now }), takes.local);
});

test("v17: the three-clock vectors are one row from the service, merged on each device at its own clock, ending alike", () => {
  const tablet = vectorNamed("a-sync-three-clocks-the-tablet-takes-the-service-s-row-on-the-tie");
  const phone = vectorNamed("a-sync-three-clocks-the-phone-takes-the-later-stamp");
  const desktop = vectorNamed("a-sync-three-clocks-the-desktop-keeps-the-row-it-pushed");
  // The stamps are what the website's writes give: the phone three minutes fast at true noon, then the
  // desktop (right) at 12:01 and the tablet (two minutes slow) at true 12:02, each over the phone's version.
  const base = { ...phone.local[0], modified: "2026-12-18T11:00:00.000Z" };
  const phoneEdit = editForAudit2(base, { body: phone.local[0].body }, { now: "2026-12-18T12:03:00.000Z", client: "ios/2.3" });
  const desktopEdit = editForAudit2(phoneEdit, { body: desktop.local[0].body }, { now: "2026-12-18T12:01:00.000Z", client: "web/2026.12" });
  const tabletEdit = editForAudit2(phoneEdit, { body: tablet.local[0].body }, { now: "2026-12-18T12:00:00.000Z", client: "android/2.3" });
  assert.deepEqual([phoneEdit], phone.local);
  assert.deepEqual([desktopEdit], desktop.local);
  assert.deepEqual([tabletEdit], tablet.local);
  assert.equal(tabletEdit.modified, desktopEdit.modified, "two devices behind the phone's stamp write the same time");
  // One row on the service, the desktop's, and one true moment by three clocks.
  for (const c of [tablet, phone, desktop]) assert.deepEqual(c.incoming, desktop.local);
  assert.equal(Date.parse(desktop.now) - Date.parse(tablet.now), 2 * 60_000);
  assert.equal(Date.parse(phone.now) - Date.parse(desktop.now), 3 * 60_000);
  assert.deepEqual(tablet.expect, desktop.expect);
  assert.deepEqual(phone.expect, desktop.expect, "all three hold the same record");
  // Nothing was clamped: the service's row is within the five minutes of the slowest clock.
  assert.ok(Date.parse(desktop.local[0].modified) <= Date.parse(tablet.now) + CLOCK_TOLERANCE_MS);
  // With no service the tablet keeps its own edit, and the three never end alike (step 4d's finding).
  assert.deepEqual(mergeSets(clone(tablet.local), clone(tablet.incoming), { now: tablet.now }), tablet.local);
});

test("v17: one trash record's held copies that tie keep the service's row's, and the local one with no service", () => {
  const sync = vectorNamed("collapse-sync-one-trash-id-held-copies-that-tie-keep-the-service-s-row-s");
  const plain = vectorNamed("collapse-one-trash-id-held-copies-that-tie-keep-the-local-copy-s");
  assert.deepEqual(plain.local, sync.local);
  assert.deepEqual(plain.incoming, sync.incoming);
  const [mine, theirs] = [sync.local[0], sync.incoming[0]];
  assert.equal(mine.id, theirs.id, "one trash record");
  assert.equal(mine.deletedAt, theirs.deletedAt);
  assert.equal(mine.record.modified, theirs.record.modified, "the held copies tie");
  assert.notEqual(mine.record.body, theirs.record.body);
  assert.deepEqual(sync.expect, sync.incoming);
  assert.deepEqual(plain.expect, plain.local);
  assert.equal("service" in plain, false);
});
