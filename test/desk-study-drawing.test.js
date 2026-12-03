// What Featherboa's Phase 9b added to Study's model (desk-study.mjs) to draw
// Scripture's panes of tabs: a saved count wider than the window drawn in the
// panes that fit (`drawnPanes`, SD-15), the tabs that fold into "N more"
// (`foldTabs`, SD-27), a tab brought forward with nothing else changed
// (`bringForward`, SD-30, Q112), a pinned tab's own passage (`setPinnedAt`,
// SD-34), the tour's place numbered past the reader's (`openingPlace`'s
// `seq`), and a fresh LIT tab that leaves the one that leads alone (Q198).

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bringForward, drawnPanes, findTab, foldTabs, followedPassage, freshState, getPlace, leadLit, moveTab, openThing,
  openingPlace, passageOf, readingPassage, selectTab, setCount, setFollowing, setPinnedAt, tabsOf,
} from "../src/lib/desk-study.mjs";

const SCRIPTURE = { kind: "scripture" };
const kinds = (panes) => panes.map((p) => p.tabs.map((t) => t.kind));
const ids = (panes) => panes.map((p) => p.tabs.map((t) => t.id));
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
