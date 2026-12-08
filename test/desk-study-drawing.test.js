// What Featherboa's Phase 9b added to Study's model (desk-study.mjs) to draw
// Scripture's panes of tabs: a saved count wider than the window drawn in the
// panes that fit (`drawnPanes`, SD-15), the tabs that fold into "N more"
// (`foldTabs`, SD-27), a tab brought forward with nothing else changed
// (`bringForward`, SD-30, Q112), a pinned tab's own passage (`setPinnedAt`,
// SD-34), the tour's place numbered past the reader's (`openingPlace`'s
// `seq`), a fresh LIT tab that leaves the one that leads alone (Q198), and a
// tab put in another place of its row, or let go between two tabs of a drawn
// one (`reorderTab`, `dropTab`; Q457).

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bringForward, closeTab, drawnPanes, dropTab, findTab, foldTabs, followedPassage, freshState, getPlace, isLead, lastLit, leadLit, moveTab, openNewTab, openThing,
  openPlace, openingPlace, passageOf, readingPassage, readState, reorderTab, selectTab, setCount, setFollowing, setLead, setPinnedAt, setWorking, tabsOf,
  writeState,
} from "../src/lib/desk-study.mjs";

const SCRIPTURE = { kind: "scripture" };
const kinds = (panes) => panes.map((p) => p.tabs.map((t) => t.kind));
const ids = (panes) => panes.map((p) => p.tabs.map((t) => t.id));
const kindsOf = (pane) => pane.tabs.map((t) => t.kind);
const place = (s) => getPlace(s, SCRIPTURE);

/** Three panes: the LIT; Notes and Footnotes; This verse and Greek; the third working. */
function three() {
  let s = setCount(freshState({ passage: "john 3:16" }), SCRIPTURE, 3);
  s = moveTab(s, SCRIPTURE, "t4", 2);
  s = moveTab(s, SCRIPTURE, "t5", 2);
  return s;
}

// ---- drawnPanes ------------------------------------------------------------------

test("a place drawn with room for all its panes is drawn as it is", () => {
  const p = place(three());
  const d = drawnPanes(p, 3);
  assert.deepEqual(kinds(d.panes), [["lit"], ["mine", "footnotes"], ["verse", "greek"]]);
  assert.deepEqual(d.panes.map((x) => x.from), [[0], [1], [2]]);
  assert.deepEqual(d.panes.map((x) => x.open), p.panes.map((x) => x.open));
  assert.equal(d.working, 2);
  assert.deepEqual(drawnPanes(p, 7), d, "more room than panes changes nothing");
});

test("a saved count wider than the window: the last pane that fits holds the rest's tabs, in order, and shows the working one's", () => {
  const p = place(three());
  const d = drawnPanes(p, 2);
  assert.deepEqual(kinds(d.panes), [["lit"], ["mine", "footnotes", "verse", "greek"]]);
  assert.deepEqual(d.panes[1].from, [1, 2]);
  assert.equal(d.panes[1].open, p.panes[2].open, "the working pane was folded in, so its open tab shows");
  assert.equal(d.working, 1);
  // The working pane drawn as it is: the folded panes show the first open tab among them.
  const s2 = selectTab(three(), SCRIPTURE, "t1");
  const d2 = drawnPanes(place(s2), 2);
  assert.equal(d2.working, 0);
  assert.equal(d2.panes[1].open, place(s2).panes[1].open);
  // One pane: everything in it.
  const d1 = drawnPanes(p, 1);
  assert.deepEqual(kinds(d1.panes), [["lit", "mine", "footnotes", "verse", "greek"]]);
  assert.deepEqual(d1.panes[0].from, [0, 1, 2]);
  assert.equal(d1.working, 0);
});

test("drawing changes nothing: the place keeps its count, and a wider window draws every pane again", () => {
  const p = place(three());
  const before = structuredClone(p);
  drawnPanes(p, 1);
  drawnPanes(p, 2);
  assert.deepEqual(p, before);
  assert.equal(p.count, 3);
  // A count of nothing or junk draws one pane.
  assert.equal(drawnPanes(p, 0).panes.length, 1);
  assert.equal(drawnPanes(p, Number.NaN).panes.length, 1);
});

test("an empty pane folded into the last is nothing more", () => {
  let s = setCount(freshState(), SCRIPTURE, 3); // the third pane opens empty
  const d = drawnPanes(place(s), 2);
  assert.deepEqual(kinds(d.panes), [["lit"], ["mine", "footnotes", "verse", "greek"]]);
  assert.equal(d.panes[1].open, "t2");
  s = moveTab(s, SCRIPTURE, "t2", 2);
  const d2 = drawnPanes(place(s), 2);
  assert.deepEqual(kinds(d2.panes)[1], ["footnotes", "verse", "greek", "mine"]);
});

test("the + shows its New tab at the row's end, open, in every drawing (BVJ, 2026-12-07)", () => {
  /** The + after drawn pane `j`'s tabs, as the page presses it; then that row as drawn. */
  const plus = (s, shown, j) => {
    const next = openNewTab(s, SCRIPTURE, drawnPanes(place(s), shown).panes[j].from);
    return { s: next, row: drawnPanes(place(next), shown).panes[j] };
  };
  const openKind = (row) => row.tabs.find((t) => t.id === row.open)?.kind;
  // The report: in the last pane, with the Notebook at the front nothing happened,
  // and with another tab at the front the Notebook came forward.
  for (const front of ["t2", "t3", "t5"]) {
    const { s, row } = plus(selectTab(freshState({ passage: "john 3:16" }), SCRIPTURE, front), 2, 1);
    assert.deepEqual(row.tabs.map((t) => t.kind), ["mine", "footnotes", "verse", "greek", "new"], front);
    assert.equal(openKind(row), "new", front);
    assert.equal(place(s).working, 1, front);
  }
  // One pane: the same.
  let { row } = plus(setCount(freshState(), SCRIPTURE, 1), 1, 0);
  assert.equal(openKind(row), "new");
  assert.equal(row.tabs.at(-1).id, row.open);
  // Three panes in a window for two: the end of the row is the third pane's, whichever pane is at the front.
  for (const front of ["t2", "t4"]) {
    const { s, row: joined } = plus(selectTab(three(), SCRIPTURE, front), 2, 1);
    assert.deepEqual(joined.tabs.map((t) => t.kind), ["mine", "footnotes", "verse", "greek", "new"], front);
    assert.equal(openKind(joined), "new", front);
    assert.deepEqual(kindsOf(place(s).panes[2]), ["verse", "greek", "new"], front);
    assert.equal(place(s).working, 2, front);
    // Pressed again behind another tab, the same New tab comes forward.
    const again = plus(selectTab(s, SCRIPTURE, "t2"), 2, 1);
    assert.equal(again.row.tabs.filter((t) => t.kind === "new").length, 1, front);
    assert.equal(again.row.open, joined.open, front);
  }
  // A third pane that only waits shows nothing in the row, so the New tab goes to the end of the second.
  const waiting = setCount(freshState(), SCRIPTURE, 3);
  assert.deepEqual(kindsOf(place(waiting).panes[2]), ["new"]);
  let after;
  ({ s: after, row } = plus(waiting, 2, 1));
  assert.deepEqual(row.tabs.map((t) => t.kind), ["mine", "footnotes", "verse", "greek", "new"]);
  assert.equal(openKind(row), "new");
  assert.equal(findTab(place(after), row.open).pane, 1);
  assert.deepEqual(kindsOf(place(after).panes[2]), ["new"], "the waiting pane still waits");
  // What it opens takes its place at the end of the row.
  const picked = openThing(after, SCRIPTURE, { kind: "search" }, { pane: 1, fresh: true });
  const drawn = drawnPanes(place(picked), 2).panes[1];
  assert.deepEqual(drawn.tabs.map((t) => t.kind), ["mine", "footnotes", "verse", "greek", "search"]);
  assert.equal(openKind(drawn), "search");
  // Every pane waiting, the row shows one New tab, which the + brings forward.
  let bare = setCount(freshState(), SCRIPTURE, 3);
  for (const id of ["t1", "t2", "t3", "t4", "t5"]) bare = closeTab(bare, SCRIPTURE, id);
  ({ row } = plus(bare, 1, 0));
  assert.deepEqual(row.tabs.map((t) => t.kind), ["new"]);
  assert.equal(row.open, place(bare).panes[0].tabs[0].id);
});

// ---- foldTabs --------------------------------------------------------------------

test("tabs that fit all show", () => {
  assert.deepEqual(foldTabs([100, 100, 100], 300, 0, 70), [0, 1, 2]);
  assert.deepEqual(foldTabs([], 300, null, 70), []);
});

test("tabs that don't fit: as many as fit beside “N more” from the left, and the open one in its place", () => {
  const eight = Array(8).fill(100);
  // 330px of room, 70 for the button: two fit.
  assert.deepEqual(foldTabs(eight, 330, 0, 70), [0, 1]);
  assert.deepEqual(foldTabs(eight, 330, 1, 70), [0, 1]);
  // The open tab takes the room of the last that fit.
  assert.deepEqual(foldTabs(eight, 330, 7, 70), [0, 7]);
  assert.deepEqual(foldTabs(eight, 330, 4, 70), [0, 4]);
  // Widths differ: the open tab may take the room of more than one.
  assert.deepEqual(foldTabs([60, 60, 60, 200, 60], 330, 3, 70), [0, 3]);
  // No room for any but the open one.
  assert.deepEqual(foldTabs([100, 100, 100], 120, 2, 70), [2]);
  // An open index that is no tab's shows only what fits.
  assert.deepEqual(foldTabs(eight, 330, -1, 70), [0, 1]);
  assert.deepEqual(foldTabs(eight, 330, null, 70), [0, 1]);
  assert.deepEqual(foldTabs(eight, 330, 99, 70), [0, 1]);
});

// ---- bringForward ----------------------------------------------------------------

test("bringing a tab forward opens it in its pane and changes nothing else (Q112)", () => {
  const s = three(); // the third pane is working, t1 the LIT the others follow
  const p0 = place(s);
  const next = bringForward(s, SCRIPTURE, "t3");
  const p = place(next);
  assert.equal(p.panes[1].open, "t3");
  assert.equal(p.working, p0.working, "the working pane stays");
  assert.equal(p.lit, p0.lit);
  assert.deepEqual(ids(p.panes), ids(p0.panes));
  // Already forward, or no such tab: the same state.
  assert.ok(bringForward(next, SCRIPTURE, "t3") === next);
  assert.ok(bringForward(next, SCRIPTURE, "t99") === next);
  // A second LIT tab brought forward doesn't take the lead (selectTab does).
  const two = openThing(s, SCRIPTURE, { kind: "lit", at: "romans 8" }, { pane: 1 });
  const lit2 = tabsOf(place(two)).filter((t) => t.tab.kind === "lit")[1].tab.id;
  const back = selectTab(two, SCRIPTURE, "t1");
  const forward = bringForward(bringForward(back, SCRIPTURE, "t2"), SCRIPTURE, lit2);
  assert.equal(place(forward).lit, "t1");
  assert.equal(leadLit(place(forward)).id, "t1");
});

// ---- following and pinning -------------------------------------------------------

test("Follow reading off pins a tab where it is; its own passage then moves only it, and on again it follows (SD-34)", () => {
  let s = freshState({ passage: "john 3:16" });
  s = setFollowing(s, SCRIPTURE, "t4", false); // This verse, pinned at John 3:16
  assert.deepEqual(findTab(place(s), "t4").tab.pin, { at: "john 3:16" });
  // Its own picker moves it alone.
  const moved = setPinnedAt(s, SCRIPTURE, "t4", "romans 8:28");
  assert.deepEqual(findTab(place(moved), "t4").tab.pin, { at: "romans 8:28" });
  assert.equal(passageOf(place(moved), findTab(place(moved), "t4").tab), "romans 8:28");
  assert.equal(followedPassage(place(moved)), "john 3:16", "the LIT and the others stay");
  assert.equal(passageOf(place(moved), findTab(place(moved), "t2").tab), "john 3:16");
  // Unchanged: a tab that follows, the same passage, no passage, no tab.
  assert.ok(setPinnedAt(moved, SCRIPTURE, "t2", "acts 2") === moved);
  assert.ok(setPinnedAt(moved, SCRIPTURE, "t4", "romans 8:28") === moved);
  assert.ok(setPinnedAt(moved, SCRIPTURE, "t4", "narnia 3") === moved);
  assert.ok(setPinnedAt(moved, SCRIPTURE, "t99", "acts 2") === moved);
  // On again, it follows the LIT once more.
  const again = setFollowing(moved, SCRIPTURE, "t4", true);
  assert.equal(findTab(place(again), "t4").tab.pin, undefined);
  assert.equal(passageOf(place(again), findTab(place(again), "t4").tab), "john 3:16");
});

// ---- openingPlace's seq, and a fresh LIT tab ---------------------------------------

test("a place opened with a seq numbers its tabs from it, and junk is ignored", () => {
  const p = openingPlace("scripture", null, { passage: "john 3:16", seq: 40 });
  assert.deepEqual(ids(p.panes), [["t40"], ["t41", "t42", "t43", "t44"]]);
  assert.equal(p.lit, "t40");
  assert.equal(p.seq, 45);
  for (const seq of [0, 1, -5, 2.5, "40", null, 1e9]) {
    assert.deepEqual(ids(openingPlace("scripture", null, { seq }).panes), [["t1"], ["t2", "t3", "t4", "t5"]], String(seq));
  }
});

test("a fresh LIT tab opens where the reader is; one at a new chapter is where the reader is now, and the first still leads (Q198)", () => {
  const s = freshState({ passage: "john 3:16" });
  const fresh = openThing(s, SCRIPTURE, { kind: "lit" }, { fresh: true });
  const p = place(fresh);
  assert.deepEqual(kinds(p.panes), [["lit"], ["mine", "footnotes", "verse", "greek", "lit"]], "in the working pane");
  assert.equal(p.lit, "t1", "the reader hasn't moved in it");
  assert.equal(leadLit(p).id, "t1");
  // One opened at another chapter is the one the reader is in; the tab there
  // first still leads, so the others stay with it.
  const other = openThing(s, SCRIPTURE, { kind: "lit", at: "romans 8" });
  assert.equal(place(other).lit, tabsOf(place(other)).at(-1).tab.id);
  assert.equal(readingPassage(place(other)), "romans 8");
  assert.equal(leadLit(place(other)).id, "t1");
  assert.equal(followedPassage(place(other)), "john 3:16");
  // With no LIT tab, a fresh one leads.
  const none = openThing(openingPlaceState(), SCRIPTURE, { kind: "lit" }, { fresh: true });
  assert.equal(leadLit(place(none))?.kind, "lit");
  assert.equal(place(none).lit, tabsOf(place(none)).find((t) => t.tab.kind === "lit").tab.id);
});

/** A state whose Scripture has no LIT tab. */
function openingPlaceState() {
  let s = freshState();
  const p = place(s);
  s = { ...s, scripture: { ...p, panes: [{ tabs: [], open: null }, p.panes[1]], lit: null } };
  return s;
}

// ---- a tab's place in its row (Q457) -------------------------------------------------

/** What a reorder must leave as it was: what each drawn pane shows, which is working, and what every tab reads. */
function asRead(s, shown) {
  const p = place(s);
  const d = drawnPanes(p, shown);
  return {
    open: d.panes.map((x) => x.open),
    working: d.working,
    lead: leadLit(p)?.id ?? null,
    last: lastLit(p)?.id ?? null,
    // A New tab holds a pane's place (BVJ, 2026-12-07): no one reads it.
    tabs: Object.fromEntries(tabsOf(p).filter(({ tab }) => tab.kind !== "new").map(({ tab }) => [tab.id, { tab, passage: passageOf(p, tab), lead: tab.kind === "lit" ? isLead(p, tab.id) : null }])),
  };
}

test("a tab put in another place of its row changes the order and nothing else (Q457)", () => {
  const s = freshState({ passage: "john 3:16" });
  assert.deepEqual(ids(place(s).panes), [["t1"], ["t2", "t3", "t4", "t5"]]);
  // The open tab of the working pane, to the end.
  let next = reorderTab(s, SCRIPTURE, "t2", 3);
  assert.deepEqual(ids(place(next).panes), [["t1"], ["t3", "t4", "t5", "t2"]]);
  assert.deepEqual(asRead(next, 2), asRead(s, 2));
  // One behind it: it stays behind, and the open one stays open.
  next = reorderTab(s, SCRIPTURE, "t5", 0);
  assert.deepEqual(ids(place(next).panes), [["t1"], ["t5", "t2", "t3", "t4"]]);
  assert.deepEqual(asRead(next, 2), asRead(s, 2));
  // In a pane that isn't the working one, that pane doesn't become it.
  const left = setWorking(s, SCRIPTURE, 0);
  next = reorderTab(left, SCRIPTURE, "t4", 0);
  assert.equal(place(next).working, 0);
  assert.deepEqual(asRead(next, 2), asRead(left, 2));
  // `moveTab` to the pane it is in says the same.
  assert.deepEqual(moveTab(left, SCRIPTURE, "t4", 1, 0), next);
  // Past either end is the end; its own place, or a tab there isn't, changes nothing.
  assert.deepEqual(ids(place(reorderTab(s, SCRIPTURE, "t3", 99)).panes)[1], ["t2", "t4", "t5", "t3"]);
  assert.deepEqual(ids(place(reorderTab(s, SCRIPTURE, "t3", -4)).panes)[1], ["t3", "t2", "t4", "t5"]);
  assert.equal(reorderTab(s, SCRIPTURE, "t3", 1), s);
  assert.equal(reorderTab(s, SCRIPTURE, "t1", 5), s, "alone in its row");
  assert.equal(reorderTab(s, SCRIPTURE, "t99", 0), s);
  // Beside the Notebook, a sheet, and a collection, the same; a place that isn't kept is left alone.
  for (const ref of [{ kind: "notebook" }, { kind: "sheet", id: "s1" }, { kind: "collection", id: "c1" }]) {
    const opened = openThing(openThing(setCount(openPlace(s, ref), ref, 2), ref, { kind: "search" }), ref, { kind: "lit", at: "luke 4" });
    const [pane] = getPlace(opened, ref).panes;
    const order = pane.tabs.map((t) => t.id);
    assert.ok(order.length > 1, ref.kind);
    const swapped = getPlace(reorderTab(opened, ref, order.at(-1), 0), ref);
    assert.deepEqual(swapped.panes[0].tabs.map((t) => t.id), [order.at(-1), ...order.slice(0, -1)], ref.kind);
    assert.deepEqual([swapped.panes[0].open, swapped.working], [pane.open, getPlace(opened, ref).working], ref.kind);
  }
  assert.equal(reorderTab(s, { kind: "sheet", id: "s9" }, "t1", 0), s);
  assert.deepEqual(readState(writeState(next)), next, "kept as it is, with nothing new stored");
  assert.deepEqual(Object.keys(place(next)).sort(), Object.keys(place(left)).sort());
});

test("two LIT tabs put in each other's place: the one that leads still leads, whichever is first (Q198, Q457)", () => {
  let s = openThing(setCount(freshState({ passage: "john 3:16" }), SCRIPTURE, 1), SCRIPTURE, { kind: "lit", at: "luke 4" }, { fresh: true });
  const other = tabsOf(place(s)).find((t) => t.tab.at === "luke 4").tab.id;
  assert.equal(leadLit(place(s)).id, "t1", "the one that was there first");
  let next = reorderTab(s, SCRIPTURE, other, 0);
  assert.equal(place(next).panes[0].tabs[0].id, other, "it is first in the row now");
  assert.equal(leadLit(place(next)).id, "t1");
  assert.deepEqual(asRead(next, 1), asRead(s, 1));
  // Made the lead, and then with following off.
  for (const lead of [(x) => setLead(x, SCRIPTURE, other, true), (x) => setLead(x, SCRIPTURE, "t1", false)]) {
    const held = lead(s);
    next = reorderTab(held, SCRIPTURE, "t1", 99);
    assert.deepEqual(asRead(next, 1), asRead(held, 1));
  }
});

test("a tab let go between two others lands there, in its own row and in another pane's (Q457)", () => {
  const s = freshState({ passage: "john 3:16" });
  // Along its own row: `at` counts the others before it.
  let next = dropTab(s, SCRIPTURE, "t2", { from: [1], at: 2, after: "t4" });
  assert.deepEqual(ids(place(next).panes)[1], ["t3", "t4", "t2", "t5"]);
  assert.deepEqual(asRead(next, 2), asRead(s, 2), "only the order");
  // In another pane's: between its tabs, open there, that pane the working one.
  next = dropTab(s, SCRIPTURE, "t1", { from: [1], at: 1, after: "t2" });
  assert.deepEqual(ids(place(next).panes)[1], ["t2", "t1", "t3", "t4", "t5"]);
  assert.deepEqual(kindsOf(place(next).panes[0]), ["new"], "the pane it left holds a New tab");
  assert.equal(place(next).panes[1].open, "t1");
  assert.equal(place(next).working, 1);
  // First, and at the end, which is where a drop on the rest of the pane goes.
  assert.deepEqual(ids(place(dropTab(s, SCRIPTURE, "t1", { from: [1], at: 0 })).panes)[1], ["t1", "t2", "t3", "t4", "t5"]);
  assert.deepEqual(dropTab(s, SCRIPTURE, "t1", { from: [1], at: 4, after: "t5" }), moveTab(s, SCRIPTURE, "t1", 1));
  // Nothing it can't do changes anything.
  assert.equal(dropTab(s, SCRIPTURE, "t99", { from: [1], at: 0 }), s);
  assert.equal(dropTab(s, SCRIPTURE, "t1", { from: [7], at: 0 }), s);
  assert.equal(dropTab(s, SCRIPTURE, "t2", { from: [1], at: 0 }), s, "its own place");
});

/** The tabs of a pane's row that show, each 100px wide with room for `fit` of them beside "N more". */
const showing = (pane, fit) =>
  foldTabs(pane.tabs.map(() => 100), fit * 100 + 99, pane.tabs.findIndex((t) => t.id === pane.open), 90).map((i) => pane.tabs[i].id);

test("in a row with tabs folded into “N more”, a tab lands where it was seen to, before the folded ones (Q457)", () => {
  let s = setCount(freshState({ passage: "john 3:16" }), SCRIPTURE, 1);
  s = selectTab(s, SCRIPTURE, "t1");
  const row = (x) => place(x).panes[0];
  assert.deepEqual(showing(row(s), 3), ["t1", "t2", "t3"], "t4 and t5 fold");
  // To the end of the tabs that show: before the folded ones, so it still shows.
  let next = dropTab(s, SCRIPTURE, "t2", { from: [0], at: 2, after: "t3" });
  assert.deepEqual(ids([row(next)])[0], ["t1", "t3", "t2", "t4", "t5"]);
  assert.deepEqual(showing(row(next), 3), ["t1", "t3", "t2"]);
  // The open tab shown ahead of ones folded before it keeps its place...
  s = selectTab(s, SCRIPTURE, "t5");
  assert.deepEqual(showing(row(s), 3), ["t1", "t2", "t5"]);
  next = dropTab(s, SCRIPTURE, "t2", { from: [0], at: 0 });
  assert.deepEqual(ids([row(next)])[0], ["t2", "t1", "t3", "t4", "t5"]);
  // ...except where a tab is let go just after it: then the two land as they show.
  next = dropTab(s, SCRIPTURE, "t1", { from: [0], at: 2, after: "t5" });
  assert.deepEqual(ids([row(next)])[0], ["t2", "t5", "t1", "t3", "t4"]);
  assert.deepEqual(showing(row(next), 3), ["t2", "t5", "t1"]);
  assert.equal(row(next).open, "t5");
  // The open one itself, dragged to the front.
  next = dropTab(s, SCRIPTURE, "t5", { from: [0], at: 0 });
  assert.deepEqual(showing(row(next), 3), ["t5", "t1", "t2"]);
});

test("a narrow window's drawn row of two panes: a tab goes where it is let go, in the pane of the tabs it lands by (Q457)", () => {
  // The LIT; Notebook and Footnotes; This verse and Greek, the second and third drawn as one.
  const s = selectTab(three(), SCRIPTURE, "t4");
  assert.deepEqual(ids(drawnPanes(place(s), 2).panes), [["t1"], ["t2", "t3", "t4", "t5"]]);
  const after = (x) => ids(drawnPanes(place(x), 2).panes);
  // Within its own pane, and up to where the two meet, it keeps its pane.
  let next = dropTab(s, SCRIPTURE, "t2", { from: [1, 2], at: 1, after: "t3" });
  assert.deepEqual(ids(place(next).panes), [["t1"], ["t3", "t2"], ["t4", "t5"]]);
  // Past it, it joins the other.
  next = dropTab(s, SCRIPTURE, "t2", { from: [1, 2], at: 2, after: "t4" });
  assert.deepEqual(ids(place(next).panes), [["t1"], ["t3"], ["t4", "t2", "t5"]]);
  assert.deepEqual(after(next), [["t1"], ["t3", "t4", "t2", "t5"]]);
  assert.deepEqual(asRead(next, 2), asRead(s, 2));
  // The tab the row shows keeps its pane, and the tabs it passed come to it.
  next = dropTab(s, SCRIPTURE, "t4", { from: [1, 2], at: 0 });
  assert.deepEqual(after(next), [["t1"], ["t4", "t2", "t3", "t5"]]);
  assert.equal(findTab(place(next), "t4").pane, 2);
  assert.equal(place(next).working, 2);
  assert.deepEqual(asRead(next, 2), asRead(s, 2));
  // So too while another pane is the working one.
  const left = setWorking(s, SCRIPTURE, 0);
  const shown = drawnPanes(place(left), 2).panes[1].open;
  next = dropTab(left, SCRIPTURE, shown, { from: [1, 2], at: 3, after: "t5" });
  assert.deepEqual(after(next)[1].at(-1), shown);
  assert.deepEqual(asRead(next, 2), asRead(left, 2));
  // From the other drawn pane: by the tab before it, and at the end in the last pane;
  // the pane it left holds a New tab.
  const fromLeft = (where) => {
    const panes = place(dropTab(s, SCRIPTURE, "t1", { from: [1, 2], ...where })).panes;
    return [kindsOf(panes[0]), ...ids(panes.slice(1))];
  };
  assert.deepEqual(fromLeft({ at: 2, after: "t3" }), [["new"], ["t2", "t3", "t1"], ["t4", "t5"]]);
  assert.deepEqual(fromLeft({ at: 3, after: "t4" }), [["new"], ["t2", "t3"], ["t4", "t1", "t5"]]);
  assert.deepEqual(fromLeft({ at: 4, after: "t5" }), [["new"], ["t2", "t3"], ["t4", "t5", "t1"]]);
  assert.deepEqual(drawnPanes(place(dropTab(s, SCRIPTURE, "t1", { from: [1, 2], at: 2, after: "t3" })), 2).panes[1].open, "t1");
});

test("whatever the panes, the window, and the tab, a reorder puts it where it says and changes nothing else (Q457)", () => {
  // Every arrangement of five tabs over three panes, one of them possibly empty.
  for (let cut = 0; cut < 36; cut++) {
    const a = cut % 6;
    const b = Math.max(a, Math.floor(cut / 6));
    let base = setCount(freshState({ passage: "john 3:16" }), SCRIPTURE, 3);
    for (const id of ["t1", "t2", "t3", "t4", "t5"]) base = moveTab(base, SCRIPTURE, id, 2);
    ["t1", "t2", "t3", "t4", "t5"].forEach((id, i) => { if (i < b) base = moveTab(base, SCRIPTURE, id, i < a ? 0 : 1); });
    for (const working of [0, 1, 2]) {
      const s = setWorking(base, SCRIPTURE, working);
      for (const shown of [1, 2, 3]) {
        const d = drawnPanes(place(s), shown);
        d.panes.forEach((dp, j) => dp.tabs.forEach((tab) => dp.tabs.forEach((_, index) => {
          const next = reorderTab(s, SCRIPTURE, tab.id, index, dp.from);
          const where = JSON.stringify([ids(place(s).panes), working, shown, tab.id, index]);
          const want = dp.tabs.map((t) => t.id).filter((id) => id !== tab.id);
          want.splice(index, 0, tab.id);
          const got = drawnPanes(place(next), shown).panes;
          assert.deepEqual(ids(got)[j], want, where);
          assert.deepEqual(asRead(next, shown), asRead(s, shown), where);
          got.forEach((x, k) => { if (k !== j) assert.deepEqual(ids([x]), ids([d.panes[k]]), where); });
          for (const pane of place(next).panes) assert.ok(pane.open === null ? !pane.tabs.length : pane.tabs.some((t) => t.id === pane.open), where);
        })));
      }
    }
  }
});
