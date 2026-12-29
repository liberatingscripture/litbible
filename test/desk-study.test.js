// Study's model of places, panes, and tabs (src/lib/desk-study.mjs; Featherboa Phase 9).
import { test } from "node:test";
import assert from "node:assert/strict";
import { greekHref } from "../src/lib/greek-search.mjs";
import { greekWordHref } from "../src/lib/greek-detect.mjs";
import {
  HANDLE, LISTS, MAX_KEPT, MAX_PANES, MIN_WIDTH, QUERY_MAX, SIDE_WIDTH, STATE_KEY, KINDS, PLACES,
  arrive, bringForward, canClose, checkState, closeTab, columnWidths, countFits, countsFor, dragLine, drawnPanes, dropTab, findTab, followedPassage, followingOff, forgetPlace,
  freshState, getPlace, goTo, goToBeside, isFollowing, isLead, kindAllowed, largestFit, lastLit, leadLit, lineBounds, lineIsDefault,
  migrateLayout, canMoveToNewPane, moveTab, moveTabTo, moveTargets, moveToNewPane, neededWidth, offerGroups, offers, openInScripture, openPlace,
  openNewTab, openThing, openingPlace, parseAddress, passageOf, paneNames, placeAddress, readState, readingPassage, reorderTab, resetLine, samePlace, searchFromHeader,
  selectTab, setCount, setFolded, setFollowing, setGreekWord, setLitAt, setPinnedAt, setPlacePassage, setLead, setTabMark, setTabQuery, setTabScope,
  listOf, setTabRecord, setWorking, showBeside, sideMax, tabHides, tabsOf, withPlace, writeState,
} from "../src/lib/desk-study.mjs";

const SCRIPTURE = { kind: "scripture" };
const NOTEBOOK = { kind: "notebook" };
const TRASH = { kind: "trash" };
const SHEET_LIST = { kind: "sheet-list" };
const COLLECTION_LIST = { kind: "collection-list" };
const LABEL_LIST = { kind: "label-list" };
const sheet = (id) => ({ kind: "sheet", id });
const collection = (id) => ({ kind: "collection", id });

function deepFreeze(v) {
  if (v && typeof v === "object" && !Object.isFrozen(v)) {
    Object.freeze(v);
    Object.values(v).forEach(deepFreeze);
  }
  return v;
}
const kinds = (pane) => pane.tabs.map((t) => t.kind);
const roundTrip = (s) => readState(writeState(s));

// ---- what a place offers ---------------------------------------------------

test("each place offers its own set (What each place shows beside it)", () => {
  assert.deepEqual(offers("scripture"), ["lit", "greek", "footnotes", "verse", "mine", "search"]);
  assert.deepEqual(offers("notebook"), ["lit", "verse", "greek", "search", "collection"]);
  assert.deepEqual(offers("collection"), ["lit", "search", "mine"]);
  assert.deepEqual(offers("sheet"), ["lit", "search", "mine", "collection", "sheet"]);
  assert.deepEqual(offers("trash"), []);
  assert.deepEqual(offers("nowhere"), []);
  assert.ok(!kindAllowed("notebook", "mine"), "no Notes beside the Notebook");
  assert.ok(!kindAllowed("sheet", "greek"), "no Greek beside a sheet");
  assert.ok(!kindAllowed("collection", "footnotes"), "no Footnotes outside Scripture");
  for (const place of PLACES) for (const k of offers(place)) assert.ok(KINDS.includes(k));
  assert.deepEqual(offerGroups("scripture").map((g) => g.group), ["scripture", "yours", "search"]);
  assert.deepEqual(offerGroups("scripture")[0].kinds, ["lit", "greek", "footnotes", "verse"]);
  assert.deepEqual(offerGroups("trash"), []);
  assert.equal(offerGroups("notebook").length, 1);
});

test("the counts a place has, and the room each needs", () => {
  assert.equal(MAX_PANES, 3);
  assert.deepEqual(countsFor("scripture"), [1, 2, 3]);
  assert.deepEqual(countsFor("sheet"), [1, 2]);
  assert.deepEqual(countsFor("trash"), []);
  assert.equal(neededWidth(1), 280);
  assert.equal(neededWidth(3), 3 * 280 + 2 * HANDLE);
  assert.deepEqual(countFits("scripture", 700).map((c) => [c.count, c.fits, c.reason]), [[1, true, null], [2, true, null], [3, false, "wider"]]);
  assert.deepEqual(countFits("trash", 700), []);
  assert.equal(largestFit("scripture", 900), 3);
  assert.equal(largestFit("scripture", 100), 1);
  assert.equal(largestFit("notebook", 2000), 2);
  assert.deepEqual(paneNames(3), ["left", "middle", "right"]);
  assert.deepEqual(paneNames(2), ["left", "right"]);
});

// ---- opening states ----------------------------------------------------------

test("a new reader: Scripture with the LIT, and beside it Notes, Footnotes, This verse, and Greek", () => {
  const s = freshState();
  assert.deepEqual(s.open, SCRIPTURE);
  const p = s.scripture;
  assert.equal(p.count, 2);
  assert.deepEqual(p.panes.map(kinds), [["lit"], ["mine", "footnotes", "verse", "greek"]]);
  assert.equal(findTab(p, p.panes[1].open).tab.kind, "mine");
  assert.equal(p.lit, p.panes[0].tabs[0].id);
  assert.equal(p.working, 1);
  assert.ok(p.panes[1].tabs.every((t) => isFollowing(t)));
});

test("each place opens with its own tabs (Opens with)", () => {
  const nb = freshState().notebook;
  assert.equal(nb.count, 2);
  assert.deepEqual(kinds(nb.panes[0]), ["lit", "verse"]);
  assert.deepEqual(kinds(openingPlace("collection", "c1").panes[0]), ["lit", "search"]);
  assert.equal(openingPlace("collection", "c1").count, 2);
  const none = openingPlace("sheet", "s1", {});
  assert.equal(none.count, 1, "a sheet in no collection starts with one pane");
  assert.deepEqual(kinds(none.panes[0]), ["new"], "and its second opens on a New tab");
  assert.equal(none.panes[0].open, none.panes[0].tabs[0].id);
  const one = openingPlace("sheet", "s1", { memberOf: ["c1"] });
  assert.equal(one.count, 2);
  assert.deepEqual(kinds(one.panes[0]), ["collection", "lit", "search", "mine"]);
  assert.equal(one.panes[0].tabs[0].collection, "c1");
  assert.equal(findTab(one, one.panes[0].open).tab.kind, "collection");
  const trash = freshState().trash;
  assert.deepEqual(trash.panes, []);
  assert.equal(trash.working, null);
});

test("a sheet in several collections opens with the one the reader came from, else the last added", () => {
  const added = openingPlace("sheet", "s1", { memberOf: ["c1", "c2", "c3"] });
  assert.equal(added.panes[0].tabs[0].collection, "c3");
  const from = openingPlace("sheet", "s1", { memberOf: ["c1", "c2", "c3"], from: collection("c2") });
  assert.equal(from.panes[0].tabs[0].collection, "c2");
  const away = openingPlace("sheet", "s1", { memberOf: ["c1", "c2"], from: collection("c9") });
  assert.equal(away.panes[0].tabs[0].collection, "c2");
  const side = openingPlace("sheet", "s1", { memberOf: ["c1", "c2"], from: NOTEBOOK });
  assert.equal(side.panes[0].tabs[0].collection, "c2");
});

test("a sheet opens as the reader left it, except from its collection's place, which always brings that collection", () => {
  let s = openPlace(freshState(), sheet("s1"), { memberOf: ["c1", "c2"] });
  assert.deepEqual(s.open, sheet("s1"));
  s = setCount(s, sheet("s1"), 1);
  s = openPlace(s, SCRIPTURE);
  s = openPlace(s, sheet("s1"), { memberOf: ["c1", "c2"] });
  assert.equal(getPlace(s, sheet("s1")).count, 1, "from the sidebar, as the reader left it");
  s = openPlace(s, sheet("s1"), { memberOf: ["c1", "c2"], from: collection("c1") });
  const p = getPlace(s, sheet("s1"));
  assert.equal(p.count, 2);
  assert.equal(findTab(p, p.panes[0].open).tab.collection, "c1");
  assert.equal(p.panes[0].tabs.filter((t) => t.kind === "collection").length, 2, "its first collection's tab stays, the new one opens");
  s = openPlace(s, sheet("s1"), { memberOf: ["c1", "c2"], from: collection("c1") });
  assert.equal(getPlace(s, sheet("s1")).panes[0].tabs.filter((t) => t.kind === "collection").length, 2, "a second visit adds nothing");
});

test("places keep their own state, and Scripture keeps its panes while the reader is elsewhere (ST-26)", () => {
  let s = freshState();
  s = setCount(s, SCRIPTURE, 3);
  const before = getPlace(s, SCRIPTURE);
  s = openPlace(s, sheet("s1"));
  s = openThing(s, sheet("s1"), { kind: "search" });
  s = openPlace(s, NOTEBOOK);
  s = setCount(s, NOTEBOOK, 1);
  s = openPlace(s, SCRIPTURE);
  assert.deepEqual(getPlace(s, SCRIPTURE), before);
  assert.equal(getPlace(s, NOTEBOOK).count, 1);
  assert.equal(getPlace(s, sheet("s1")).count, 2);
  assert.equal(getPlace(s, sheet("nope")), null);
});

test("a tab brought forward beside a place's own pane shows the pane of tabs it is in", () => {
  let s = openPlace(freshState(), NOTEBOOK);
  s = setCount(s, NOTEBOOK, 1);
  const p = getPlace(s, NOTEBOOK);
  const open = p.panes[0].open;
  const other = p.panes[0].tabs.find((t) => t.id !== open);
  // The open tab, hidden: nothing to bring forward but the pane, which shows.
  const shown = bringForward(s, NOTEBOOK, open);
  assert.equal(getPlace(shown, NOTEBOOK).count, 2);
  assert.equal(getPlace(shown, NOTEBOOK).panes[0].open, open);
  // Another tab, hidden: it opens, and the pane shows.
  const brought = bringForward(s, NOTEBOOK, other.id);
  assert.equal(getPlace(brought, NOTEBOOK).count, 2);
  assert.equal(getPlace(brought, NOTEBOOK).panes[0].open, other.id);
  // Open and shown already: nothing changes.
  assert.ok(bringForward(shown, NOTEBOOK, open) === shown);
  // Scripture has no own pane, so its count is never touched.
  let t = setCount(freshState(), SCRIPTURE, 1);
  const lit = getPlace(t, SCRIPTURE).panes[0].tabs.find((x) => x.kind !== "lit") ?? getPlace(t, SCRIPTURE).panes[0].tabs[0];
  t = bringForward(t, SCRIPTURE, lit.id);
  assert.equal(getPlace(t, SCRIPTURE).count, 1);
});

test("only the most recent sheets and collections keep a state", () => {
  let s = freshState();
  for (let i = 0; i < MAX_KEPT + 5; i++) s = openPlace(s, sheet(`s${i}`));
  assert.equal(s.sheets.length, MAX_KEPT);
  assert.equal(s.sheets[0].id, `s${MAX_KEPT + 4}`);
  assert.equal(getPlace(s, sheet("s0")), null);
  s = openPlace(s, sheet(`s${MAX_KEPT + 4 - 3}`));
  assert.equal(s.sheets[0].id, `s${MAX_KEPT + 1}`, "opening one again moves it to the front");
  assert.equal(s.sheets.length, MAX_KEPT);
  for (let i = 0; i < MAX_KEPT + 2; i++) s = openPlace(s, collection(`c${i}`));
  assert.equal(s.collections.length, MAX_KEPT);
  s = forgetPlace(s, collection(`c${MAX_KEPT + 1}`));
  assert.equal(s.collections.length, MAX_KEPT - 1);
  assert.deepEqual(s.open, SCRIPTURE, "forgetting the open place goes to Scripture");
  assert.equal(openPlace(s, sheet("bad id!")), s);
  assert.equal(openPlace(s, { kind: "elsewhere" }), s);
});

// ---- opening, moving, closing ---------------------------------------------------

test("opening brings an open tab forward, else adds to the working pane; nothing is replaced (SD-30)", () => {
  let s = freshState();
  const before = tabsOf(s.scripture).length;
  s = openThing(s, SCRIPTURE, { kind: "greek" });
  assert.equal(tabsOf(s.scripture).length, before, "Greek is open already: it comes forward");
  assert.equal(findTab(s.scripture, s.scripture.panes[1].open).tab.kind, "greek");
  s = openThing(s, SCRIPTURE, { kind: "search" });
  assert.equal(tabsOf(s.scripture).length, before + 1);
  assert.equal(s.scripture.panes[1].tabs.at(-1).kind, "search", "the working pane took it");
  const again = openThing(s, SCRIPTURE, { kind: "search" });
  assert.equal(tabsOf(again.scripture).length, before + 1);
  const second = openThing(s, SCRIPTURE, { kind: "search" }, { fresh: true });
  assert.equal(tabsOf(second.scripture).filter((t) => t.tab.kind === "search").length, 2, "two searches keep two questions open");
  const named = openThing(s, SCRIPTURE, { kind: "lit", at: "luke 3:8" }, { pane: 0 });
  assert.equal(named.scripture.panes[0].tabs.at(-1).at, "luke 3:8", "a target pane can be named");
  assert.equal(named.scripture.working, 1, "naming a pane doesn't move the working pane");
});

test("opening after a tab: the tab right after it when it is the thing, else a new one there (GK-19)", () => {
  let s = freshState();
  const [notes, footnotes] = s.scripture.panes[1].tabs.map((t) => t.id);
  s = openThing(s, SCRIPTURE, { kind: "search" }, { after: footnotes });
  assert.deepEqual(kinds(s.scripture.panes[1]), ["mine", "footnotes", "search", "verse", "greek"]);
  const search = s.scripture.panes[1].tabs[2].id;
  assert.equal(s.scripture.panes[1].open, search, "it comes forward");
  const again = openThing(selectTab(s, SCRIPTURE, notes), SCRIPTURE, { kind: "search" }, { after: footnotes });
  assert.equal(tabsOf(again.scripture).length, tabsOf(s.scripture).length, "the one there is used");
  assert.equal(again.scripture.panes[1].open, search);
  s = openThing(s, SCRIPTURE, { kind: "search" }, { after: notes });
  assert.deepEqual(kinds(s.scripture.panes[1]), ["mine", "search", "footnotes", "search", "verse", "greek"], "one elsewhere isn't the one after");
  const fresh = openThing(s, SCRIPTURE, { kind: "search" }, { after: footnotes, fresh: true });
  assert.deepEqual(kinds(fresh.scripture.panes[1]).slice(2, 5), ["footnotes", "search", "search"], "fresh adds one even there");
  const lit = s.scripture.panes[0].tabs[0].id;
  const beside = openThing(s, SCRIPTURE, { kind: "search" }, { after: lit });
  assert.deepEqual(kinds(beside.scripture.panes[0]), ["lit", "search"], "in the pane of the tab named, not the working one");
  assert.equal(beside.scripture.working, 1);
  const nobody = openThing(freshState(), SCRIPTURE, { kind: "search" }, { after: "t999" });
  assert.equal(nobody.scripture.panes[1].tabs.at(-1).kind, "search", "an id no tab has is ignored");
});

test("opening without bringing forward: what opens waits behind the tab being read (Q201)", () => {
  let s = freshState();
  const notes = s.scripture.panes[1].open;
  const same = openThing(s, SCRIPTURE, { kind: "greek", word: { verse: 16, t: 7 } }, { forward: false });
  assert.equal(same.scripture.panes[1].open, notes);
  assert.deepEqual(tabsOf(same.scripture).find((t) => t.tab.kind === "greek").tab.word, { verse: 16, t: 7 }, "it still takes the word");
  const added = openThing(s, SCRIPTURE, { kind: "search" }, { forward: false });
  assert.equal(added.scripture.panes[1].tabs.at(-1).kind, "search");
  assert.equal(added.scripture.panes[1].open, notes);
  s = closeTab(s, SCRIPTURE, s.scripture.panes[0].tabs[0].id);
  assert.deepEqual(kinds(s.scripture.panes[0]), ["new"]);
  const empty = openThing(s, SCRIPTURE, { kind: "search" }, { pane: 0, forward: false });
  assert.deepEqual(kinds(empty.scripture.panes[0]), ["search"], "a pane holding only a New tab shows what came, in its place");
  assert.equal(findTab(empty.scripture, empty.scripture.panes[0].open).tab.kind, "search");
});

test("the same chapter opens once; another chapter is another LIT tab", () => {
  let s = freshState({ passage: "john 3:1" });
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "john 3:16" });
  assert.equal(tabsOf(s.scripture).filter((t) => t.tab.kind === "lit").length, 1);
  assert.equal(leadLit(s.scripture).at, "john 3:16");
  assert.equal(s.scripture.at, "john 3:16");
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "luke 3" });
  assert.equal(tabsOf(s.scripture).filter((t) => t.tab.kind === "lit").length, 2);
  assert.equal(lastLit(s.scripture).at, "luke 3", "a new LIT tab with a passage is the one last moved in");
  assert.equal(leadLit(s.scripture).at, "john 3:16", "and the one there first is followed still (Q198)");
  assert.equal(openThing(s, SCRIPTURE, { kind: "lit", at: "not a passage" }), s);
  assert.equal(openThing(s, SCRIPTURE, { kind: "lit", at: "john 99" }), s);
});

test("a place refuses what it doesn't show", () => {
  const s = freshState();
  assert.equal(openThing(s, NOTEBOOK, { kind: "mine" }), s);
  assert.equal(openThing(s, SCRIPTURE, { kind: "sheet", sheet: "s1" }), s);
  assert.equal(openThing(s, TRASH, { kind: "lit" }), s);
  assert.equal(openThing(s, SCRIPTURE, { kind: "bogus" }), s);
  assert.equal(openThing(s, SCRIPTURE, null), s);
  assert.equal(openThing(s, sheet("none"), { kind: "lit" }), s);
});

test("beside a sheet: a collection, another sheet, never itself; opening shows the second pane", () => {
  let s = openPlace(freshState(), sheet("s1"));
  assert.equal(getPlace(s, sheet("s1")).count, 1);
  assert.equal(openThing(s, sheet("s1"), { kind: "sheet", sheet: "s1" }), s);
  s = openThing(s, sheet("s1"), { kind: "sheet", sheet: "s2" });
  assert.equal(getPlace(s, sheet("s1")).count, 2, "with one pane it opens the second");
  assert.equal(tabsOf(getPlace(s, sheet("s1"))).length, 1);
  s = openThing(s, sheet("s1"), { kind: "collection", collection: "c1" });
  const again = openThing(s, sheet("s1"), { kind: "collection", collection: "c1" });
  assert.equal(tabsOf(getPlace(again, sheet("s1"))).length, 2);
  assert.equal(openThing(s, sheet("s1"), { kind: "sheet" }), s, "a sheet tab names its sheet");
});

test("the Notebook opened from a collection's place brings that collection beside it (E304)", () => {
  let s = openPlace(freshState(), collection("c1"));
  s = setCount(s, NOTEBOOK, 1);
  s = openPlace(s, NOTEBOOK, { bring: { collection: "c1" } });
  assert.deepEqual(s.open, NOTEBOOK);
  let p = getPlace(s, NOTEBOOK);
  assert.equal(p.count, 2, "its pane of tabs shows");
  const open = findTab(p, p.panes[0].open).tab;
  assert.equal(open.kind, "collection");
  assert.equal(open.collection, "c1");
  assert.deepEqual(kinds(p.panes[0]), ["lit", "verse", "collection"], "the tabs it opens with stay");
  // Brought again, the same tab comes forward; nothing is added.
  s = selectTab(s, NOTEBOOK, p.panes[0].tabs[0].id);
  s = openPlace(s, NOTEBOOK, { bring: { collection: "c1" } });
  p = getPlace(s, NOTEBOOK);
  assert.equal(p.panes[0].tabs.filter((t) => t.kind === "collection").length, 1);
  assert.equal(findTab(p, p.panes[0].open).tab.collection, "c1");
  // Another collection is another tab; a plain visit changes nothing.
  s = openPlace(s, NOTEBOOK, { bring: { collection: "c2" } });
  assert.deepEqual(tabsOf(getPlace(s, NOTEBOOK)).filter((t) => t.tab.kind === "collection").map((t) => t.tab.collection), ["c1", "c2"]);
  const plain = openPlace(openPlace(s, SCRIPTURE), NOTEBOOK);
  assert.deepEqual(getPlace(plain, NOTEBOOK), getPlace(s, NOTEBOOK));
  // An id that isn't one brings nothing.
  const bad = openPlace(s, NOTEBOOK, { bring: { collection: "bad id!" } });
  assert.deepEqual(getPlace(bad, NOTEBOOK), getPlace(s, NOTEBOOK));
  // It is kept like any tab beside the Notebook, and "Collection…" there opens one too.
  assert.deepEqual(getPlace(roundTrip(s), NOTEBOOK), getPlace(s, NOTEBOOK));
  const picked = openThing(openPlace(freshState(), NOTEBOOK), NOTEBOOK, { kind: "collection", collection: "c3" });
  assert.equal(findTab(getPlace(picked, NOTEBOOK), getPlace(picked, NOTEBOOK).panes[0].open).tab.collection, "c3");
  // From a new reader's state too, where the Notebook was never opened.
  const first = openPlace(freshState(), NOTEBOOK, { bring: { collection: "c1" } });
  assert.equal(getPlace(first, NOTEBOOK).count, 2);
  assert.ok(tabsOf(getPlace(first, NOTEBOOK)).some((t) => t.tab.collection === "c1"));
});

test("opening in a hidden pane beside the Notebook shows it, with the tabs it kept", () => {
  let s = setCount(freshState(), NOTEBOOK, 1);
  s = openThing(s, NOTEBOOK, { kind: "greek" });
  const p = getPlace(s, NOTEBOOK);
  assert.equal(p.count, 2);
  assert.deepEqual(kinds(p.panes[0]), ["lit", "verse", "greek"]);
  assert.equal(p.panes[0].open, p.panes[0].tabs[2].id);
});

test("selecting a tab opens it, makes its pane the working one, and a LIT tab the one followed", () => {
  let s = freshState({ passage: "john 3:16" });
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "luke 3" }, { pane: 1 });
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "mark 1" }, { pane: 0 });
  const first = s.scripture.panes[0].tabs[0];
  s = selectTab(s, SCRIPTURE, first.id);
  assert.equal(s.scripture.working, 0);
  assert.equal(s.scripture.lit, first.id);
  assert.equal(s.scripture.at, "john 3:16");
  assert.equal(selectTab(s, SCRIPTURE, "t999"), s);
  assert.equal(setWorking(s, SCRIPTURE, 1).scripture.working, 1);
  assert.equal(setWorking(s, SCRIPTURE, 5), s);
  assert.equal(setWorking(s, TRASH, 0), s);
});

test("tabs move between panes, within one, and by name (SD-32)", () => {
  let s = freshState();
  const lit = s.scripture.panes[0].tabs[0].id;
  const greek = s.scripture.panes[1].tabs[3].id;
  s = moveTab(s, SCRIPTURE, greek, 0);
  assert.deepEqual(kinds(s.scripture.panes[0]), ["lit", "greek"]);
  assert.equal(s.scripture.panes[0].open, greek);
  assert.equal(s.scripture.working, 0);
  assert.deepEqual(kinds(s.scripture.panes[1]), ["mine", "footnotes", "verse"]);
  s = moveTab(s, SCRIPTURE, greek, 0, 0);
  assert.deepEqual(kinds(s.scripture.panes[0]), ["greek", "lit"], "to an index");
  s = moveTabTo(s, SCRIPTURE, lit, "right");
  assert.equal(s.scripture.panes[1].tabs.at(-1).id, lit);
  assert.deepEqual(moveTargets(s, SCRIPTURE, lit).map((t) => t.name), ["left"]);
  s = setCount(s, SCRIPTURE, 3);
  assert.deepEqual(moveTargets(s, SCRIPTURE, lit).map((t) => t.name), ["left", "right"]);
  s = moveTab(s, SCRIPTURE, lit, 0);
  assert.deepEqual(moveTargets(s, SCRIPTURE, lit).map((t) => t.name), ["middle", "right"]);
  const before = s;
  assert.equal(moveTabTo(s, SCRIPTURE, lit, "middle").scripture.panes[1].tabs.at(-1).id, lit);
  assert.equal(moveTabTo(setCount(s, SCRIPTURE, 1), SCRIPTURE, lit, "middle").scripture.panes.length, 1);
  assert.equal(moveTab(before, SCRIPTURE, lit, 9), before);
  assert.equal(moveTab(before, SCRIPTURE, "t999", 0), before);
  assert.deepEqual(moveTargets(freshState(), NOTEBOOK, "t1"), [], "one row of tabs beside the Notebook: nowhere to move");
});

test("a tab let go at the right edge gets a pane of its own there (Q461)", () => {
  let s = freshState();
  const lit = s.scripture.panes[0].tabs[0].id;
  const [mine, foot] = s.scripture.panes[1].tabs.map((t) => t.id);
  assert.equal(s.scripture.count, 2);
  assert.equal(canMoveToNewPane(s, SCRIPTURE, foot, neededWidth(3)), true);
  assert.equal(canMoveToNewPane(s, SCRIPTURE, foot, neededWidth(3) - 1), false, "the room holds no third pane");
  assert.equal(moveToNewPane(s, SCRIPTURE, foot, { available: neededWidth(3) - 1 }), s);
  s = moveToNewPane(s, SCRIPTURE, foot, { available: neededWidth(3) });
  const p = s.scripture;
  assert.equal(p.count, 3);
  assert.deepEqual(kinds(p.panes[0]), ["lit"], "the other panes keep their tabs");
  assert.deepEqual(kinds(p.panes[1]), ["mine", "verse", "greek"]);
  assert.equal(p.panes[1].open, mine);
  assert.deepEqual(p.panes[2].tabs.map((t) => t.id), [foot]);
  assert.equal(p.panes[2].open, foot);
  assert.equal(p.working, 2, "its pane is the working one");
  assert.equal(canMoveToNewPane(s, SCRIPTURE, lit), false, "three panes is the most");
  assert.equal(moveToNewPane(s, SCRIPTURE, lit), s);

  // From one pane: any tab but the only one.
  let one = setCount(freshState(), SCRIPTURE, 1);
  assert.equal(canMoveToNewPane(one, SCRIPTURE, lit), true);
  one = moveToNewPane(one, SCRIPTURE, lit);
  assert.equal(one.scripture.count, 2);
  assert.deepEqual(one.scripture.panes[1].tabs.map((t) => t.id), [lit]);
  assert.equal(one.scripture.panes[0].tabs.length, 4);
  const alone = moveTab(setCount(moveTab(freshState(), SCRIPTURE, lit, 1), SCRIPTURE, 1), SCRIPTURE, lit, 0);
  const only = closeTab(closeTab(closeTab(closeTab(alone, SCRIPTURE, mine), SCRIPTURE, foot), SCRIPTURE, alone.scripture.panes[0].tabs[2].id), SCRIPTURE, alone.scripture.panes[0].tabs[3].id);
  assert.deepEqual(only.scripture.panes[0].tabs.map((t) => t.id), [lit]);
  assert.equal(canMoveToNewPane(only, SCRIPTURE, lit), false, "the only tab of the only pane: it would only move over");

  // The last pane's only tab would leave an empty pane where it was; the first pane's may go.
  let two = moveTab(moveTab(moveTab(moveTab(freshState(), SCRIPTURE, lit, 1), SCRIPTURE, mine, 0), SCRIPTURE, foot, 0), SCRIPTURE, s.scripture.panes[1].tabs[1].id, 0);
  assert.deepEqual(two.scripture.panes.map((q) => q.tabs.length), [3, 2]);
  two = moveTab(two, SCRIPTURE, two.scripture.panes[1].tabs[1].id, 0);
  assert.equal(two.scripture.panes[1].tabs.length, 1);
  assert.equal(canMoveToNewPane(two, SCRIPTURE, two.scripture.panes[1].tabs[0].id), false);
  assert.equal(canMoveToNewPane(two, SCRIPTURE, mine), true);

  // Only Scripture: a side place's second pane is the one beside it.
  assert.equal(canMoveToNewPane(freshState(), NOTEBOOK, "t1"), false);
  assert.equal(canMoveToNewPane(freshState(), SCRIPTURE, "t999"), false);
});

test("closing opens the neighbor, and a pane left with no tabs holds a New tab, which doesn't close", () => {
  let s = freshState();
  const [mine, foot, verse, greek] = s.scripture.panes[1].tabs.map((t) => t.id);
  s = closeTab(s, SCRIPTURE, mine);
  assert.equal(s.scripture.panes[1].open, foot, "the next tab opens");
  s = selectTab(s, SCRIPTURE, greek);
  s = closeTab(s, SCRIPTURE, greek);
  assert.equal(s.scripture.panes[1].open, verse, "else the previous");
  s = closeTab(closeTab(closeTab(s, SCRIPTURE, foot), SCRIPTURE, verse), SCRIPTURE, "nothing");
  assert.equal(s.scripture.panes.length, 2, "the pane stays");
  assert.deepEqual(kinds(s.scripture.panes[1]), ["new"], "holding a New tab");
  const fresh = s.scripture.panes[1].tabs[0].id;
  assert.equal(s.scripture.panes[1].open, fresh);
  assert.ok(!canClose(s, SCRIPTURE, fresh));
  assert.equal(closeTab(s, SCRIPTURE, fresh), s, "a New tab alone in its pane doesn't close");
  const lit = s.scripture.panes[0].tabs[0].id;
  assert.ok(canClose(s, SCRIPTURE, lit));
  s = closeTab(s, SCRIPTURE, lit);
  assert.deepEqual(kinds(s.scripture.panes[0]), ["new"]);
  assert.equal(s.scripture.lit, null);
  assert.equal(leadLit(s.scripture), null);
});

test("the + opens a New tab at the row's end, and what opens over it takes its place (BVJ, 2026-12-07)", () => {
  let s = freshState();
  const [, foot] = s.scripture.panes[1].tabs.map((t) => t.id);
  s = setWorking(s, SCRIPTURE, 0);
  s = openNewTab(s, SCRIPTURE, 1);
  assert.deepEqual(kinds(s.scripture.panes[1]), ["mine", "footnotes", "verse", "greek", "new"]);
  const made = s.scripture.panes[1].tabs.at(-1).id;
  assert.equal(s.scripture.panes[1].open, made, "open");
  assert.equal(s.scripture.working, 1, "its pane the working one");
  assert.ok(canClose(s, SCRIPTURE, made), "beside other tabs it closes");
  // A second press brings the same one forward.
  s = selectTab(s, SCRIPTURE, foot);
  const again = openNewTab(s, SCRIPTURE, 1);
  assert.equal(again.scripture.panes[1].tabs.filter((t) => t.kind === "new").length, 1);
  assert.equal(again.scripture.panes[1].open, made);
  assert.equal(openNewTab(s, SCRIPTURE, 5), s);
  assert.equal(openNewTab(s, TRASH, 0), s, "the Trash has no tabs");
  // A choice from its list takes its place in the row.
  s = openThing(again, SCRIPTURE, { kind: "search" }, { pane: 1, fresh: true });
  assert.deepEqual(kinds(s.scripture.panes[1]), ["mine", "footnotes", "verse", "greek", "search"]);
  assert.equal(findTab(s.scripture, s.scripture.panes[1].open).tab.kind, "search");
  // In the middle of the row, it is replaced where it stands.
  s = openNewTab(s, SCRIPTURE, 1);
  const mid = s.scripture.panes[1].tabs.at(-1).id;
  s = reorderTab(s, SCRIPTURE, mid, 1);
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "luke 3" }, { pane: 1, fresh: true });
  assert.deepEqual(kinds(s.scripture.panes[1]), ["mine", "lit", "footnotes", "verse", "greek", "search"]);
  // Behind another tab it waits: what opens behind leaves it be.
  s = openNewTab(s, SCRIPTURE, 1);
  s = selectTab(s, SCRIPTURE, foot);
  s = openThing(s, SCRIPTURE, { kind: "greek" }, { pane: 1, fresh: true, forward: false });
  assert.equal(s.scripture.panes[1].tabs.filter((t) => t.kind === "new").length, 1);
  // A tab moved onto it takes its place too.
  const lone = setCount(freshState(), SCRIPTURE, 3);
  const notes = lone.scripture.panes[1].tabs[0].id;
  const moved = moveTab(lone, SCRIPTURE, notes, 2);
  assert.deepEqual(kinds(moved.scripture.panes[2]), ["mine"]);
});

/** Every tab of Scripture's pane `i` closed: the pane is left holding a New tab. */
const closeAll = (s, i) => s.scripture.panes[i].tabs.reduce((t, tab) => closeTab(t, SCRIPTURE, tab.id), s);

test("panes joined into one keep no New tab beside other tabs, drawn or counted down", () => {
  let s = setCount(freshState(), SCRIPTURE, 3);
  s = setWorking(s, SCRIPTURE, 2);
  const down = setCount(s, SCRIPTURE, 2);
  assert.deepEqual(kinds(down.scripture.panes[1]), ["mine", "footnotes", "verse", "greek"]);
  assert.equal(findTab(down.scripture, down.scripture.panes[1].open).tab.kind, "mine", "the last pane's own open tab");
  // A pane holding only a New tab gives way to the closed pane's open tab.
  let t = setCount(freshState(), SCRIPTURE, 3);
  const greek = t.scripture.panes[1].tabs[3].id;
  t = moveTab(t, SCRIPTURE, greek, 2);
  t = closeAll(t, 1);
  assert.deepEqual(kinds(t.scripture.panes[1]), ["new"]);
  t = setCount(t, SCRIPTURE, 2);
  assert.deepEqual(kinds(t.scripture.panes[1]), ["greek"]);
  assert.equal(t.scripture.panes[1].open, greek);
  // Drawn as one, a hidden pane's New tab isn't drawn beside the others.
  const drawn = drawnPanes(setCount(freshState(), SCRIPTURE, 3).scripture, 2);
  assert.deepEqual(drawn.panes[1].tabs.map((x) => x.kind), ["mine", "footnotes", "verse", "greek"]);
  // Two panes of New tabs alone join as one New tab.
  const two = drawnPanes(setCount(closeAll(freshState(), 1), SCRIPTURE, 3).scripture, 2);
  assert.deepEqual(two.panes[1].tabs.map((x) => x.kind), ["new"]);
});

test("a saved layout's empty pane reads back holding a New tab, and a New tab is kept", () => {
  const v = { v: 2, scripture: { count: 2, panes: [{ tabs: [{ id: "t1", kind: "lit" }], open: "t1" }, { tabs: [], open: null }], working: 1, seq: 2 } };
  const s = checkState(v);
  assert.deepEqual(kinds(s.scripture.panes[1]), ["new"]);
  assert.equal(s.scripture.panes[1].tabs[0].id, "t2", "numbered past the tabs read");
  assert.deepEqual(readState(writeState(s)).scripture.panes[1].tabs, [{ id: "t2", kind: "new" }]);
  // A sheet's pane beside it keeps one too.
  const sheetNew = checkState({ ...v, sheets: [{ id: "s1", count: 2, panes: [{ tabs: [{ id: "t4", kind: "new" }], open: "t4" }] }] });
  assert.deepEqual(kinds(sheetNew.sheets[0].panes[0]), ["new"]);
});

// ---- the count -------------------------------------------------------------------

test("changing the count keeps everything: down merges into the last pane, up opens a New tab (SD-33)", () => {
  let s = freshState();
  s = setCount(s, SCRIPTURE, 3);
  assert.equal(s.scripture.panes.length, 3);
  assert.deepEqual(kinds(s.scripture.panes[2]), ["new"], "a new pane opens on a New tab");
  assert.equal(s.scripture.panes[2].open, s.scripture.panes[2].tabs[0].id);
  const verse = s.scripture.panes[1].tabs[2].id;
  s = moveTab(s, SCRIPTURE, verse, 2);
  s = setWorking(s, SCRIPTURE, 2);
  s = setCount(s, SCRIPTURE, 1);
  assert.equal(s.scripture.count, 1);
  assert.deepEqual(kinds(s.scripture.panes[0]), ["lit", "mine", "footnotes", "greek", "verse"], "tabs keep their order");
  assert.equal(s.scripture.working, 0);
  s = setCount(s, SCRIPTURE, 2);
  assert.deepEqual(kinds(s.scripture.panes[1]), ["new"]);
  // Going down keeps the last pane's open tab open.
  let t = setCount(freshState(), SCRIPTURE, 3);
  t = moveTab(t, SCRIPTURE, t.scripture.panes[1].tabs[0].id, 2);
  const open = t.scripture.panes[1].open;
  t = setCount(t, SCRIPTURE, 2);
  assert.equal(t.scripture.panes[1].open, open, "the last pane's own open tab stays open");
  assert.equal(t.scripture.panes[1].tabs.at(-1).kind, "mine", "the closed pane's tab joins it, after");
  assert.equal(setCount(t, SCRIPTURE, 4), t);
  assert.equal(setCount(t, SCRIPTURE, 2), t);
  assert.equal(setCount(t, TRASH, 2), t);
});

test("a count the window can't hold is refused when the room is given (SD-16, SD-17)", () => {
  const s = freshState();
  assert.equal(setCount(s, SCRIPTURE, 3, { available: 700 }), s);
  assert.equal(setCount(s, SCRIPTURE, 3, { available: neededWidth(3) }).scripture.count, 3);
  assert.equal(setCount(s, SCRIPTURE, 1, { available: 300 }).scripture.count, 1);
});

test("the Notebook, a sheet, and a collection are Panes 1 2, and the hidden pane keeps its tabs", () => {
  let s = freshState();
  assert.deepEqual(countsFor("notebook"), [1, 2]);
  assert.equal(setCount(s, NOTEBOOK, 3), s);
  s = setCount(s, NOTEBOOK, 1);
  const p = getPlace(s, NOTEBOOK);
  assert.equal(p.count, 1);
  assert.equal(p.panes.length, 1);
  assert.deepEqual(kinds(p.panes[0]), ["lit", "verse"]);
  assert.deepEqual(kinds(getPlace(setCount(s, NOTEBOOK, 2), NOTEBOOK).panes[0]), ["lit", "verse"]);
});

// ---- widths -----------------------------------------------------------------------

test("columns are whole pixels, none under the minimum, summing to the room", () => {
  const s = setCount(freshState(), SCRIPTURE, 3);
  const w = columnWidths(s, SCRIPTURE, 1000);
  assert.equal(w.length, 3);
  assert.equal(w.reduce((a, b) => a + b, 0) + 2 * HANDLE, 1000);
  assert.ok(w.every((x) => Number.isInteger(x) && x >= MIN_WIDTH));
  assert.deepEqual(columnWidths(s, SCRIPTURE, 700), [280, 280, 280], "the page scrolls where it can't hold them");
  assert.deepEqual(columnWidths(freshState(), TRASH, 900), [900]);
  assert.deepEqual(columnWidths(setCount(freshState(), SCRIPTURE, 1), SCRIPTURE, 900), [900]);
});

test("each count remembers its own widths: three to two and back returns the three-pane sizes (SD-36)", () => {
  let s = setCount(freshState(), SCRIPTURE, 3);
  s = dragLine(s, SCRIPTURE, 0, 120, 1200);
  const three = columnWidths(s, SCRIPTURE, 1200);
  assert.notDeepEqual(three, columnWidths(setCount(freshState(), SCRIPTURE, 3), SCRIPTURE, 1200));
  s = setCount(s, SCRIPTURE, 2);
  assert.deepEqual(columnWidths(s, SCRIPTURE, 1200).map((x) => x), [597, 597], "two panes are even until dragged");
  s = dragLine(s, SCRIPTURE, 0, -100, 1200);
  s = setCount(s, SCRIPTURE, 3);
  assert.deepEqual(columnWidths(s, SCRIPTURE, 1200), three);
  s = setCount(s, SCRIPTURE, 2);
  assert.deepEqual(columnWidths(s, SCRIPTURE, 1200), [497, 697]);
});

test("a dragged width keeps its share when the window changes", () => {
  let s = dragLine(freshState(), SCRIPTURE, 0, 200, 1000);
  const wide = columnWidths(s, SCRIPTURE, 1800);
  assert.ok(wide[0] / wide[1] > 1.4);
  const narrow = columnWidths(s, SCRIPTURE, 700);
  assert.ok(narrow.every((x) => x >= MIN_WIDTH));
  assert.equal(narrow[0] + narrow[1] + HANDLE, 700);
});

test("a line stops at the minimum, and its bounds say where", () => {
  const s = freshState();
  const b = lineBounds(s, SCRIPTURE, 0, 1000);
  assert.equal(b.min, MIN_WIDTH);
  assert.equal(b.max, 1000 - HANDLE - MIN_WIDTH);
  assert.equal(b.value, 497);
  const far = dragLine(s, SCRIPTURE, 0, 5000, 1000);
  assert.deepEqual(columnWidths(far, SCRIPTURE, 1000), [b.max, MIN_WIDTH]);
  const back = dragLine(s, SCRIPTURE, 0, -5000, 1000);
  assert.deepEqual(columnWidths(back, SCRIPTURE, 1000), [MIN_WIDTH, b.max]);
  assert.equal(lineBounds(s, SCRIPTURE, 1, 1000), null);
  assert.equal(lineBounds(s, SCRIPTURE, 0, 500), null);
  assert.equal(dragLine(s, SCRIPTURE, 0, 50, 500), s);
  assert.equal(dragLine(s, SCRIPTURE, 0, NaN, 1000), s);
  assert.equal(lineBounds(setCount(s, SCRIPTURE, 1), SCRIPTURE, 0, 1000), null);
});

test("a reset per line restores that line's default and leaves the others (E189)", () => {
  let s = setCount(freshState(), SCRIPTURE, 3);
  s = dragLine(s, SCRIPTURE, 0, 100, 1200);
  s = dragLine(s, SCRIPTURE, 1, -80, 1200);
  assert.ok(!lineIsDefault(s, SCRIPTURE, 0));
  const reset = resetLine(s, SCRIPTURE, 0);
  const w = columnWidths(reset, SCRIPTURE, 1200);
  assert.ok(Math.abs(w[0] - w[1]) <= 1);
  assert.ok(lineIsDefault(reset, SCRIPTURE, 0));
  assert.ok(!lineIsDefault(reset, SCRIPTURE, 1) || Math.abs(w[1] - w[2]) <= 1);
  assert.equal(resetLine(reset, SCRIPTURE, 0), reset, "nothing to reset");
  const fresh = freshState();
  assert.equal(resetLine(fresh, SCRIPTURE, 0), fresh, "an even line has nothing to reset");
});

test("beside a sheet the pane keeps its own width, 320px at first, and the sheet takes the rest", () => {
  let s = openPlace(freshState(), sheet("s1"), { memberOf: ["c1"] });
  assert.deepEqual(columnWidths(s, sheet("s1"), 1100), [1100 - HANDLE - SIDE_WIDTH, SIDE_WIDTH]);
  assert.deepEqual(columnWidths(s, sheet("s1"), 1800), [1800 - HANDLE - SIDE_WIDTH, SIDE_WIDTH], "the pane doesn't grow with the window");
  s = dragLine(s, sheet("s1"), 0, -30, 1100);
  assert.deepEqual(columnWidths(s, sheet("s1"), 1100)[1], 350);
  assert.ok(!lineIsDefault(s, sheet("s1"), 0));
  assert.equal(getPlace(s, sheet("s1")).side, 350);
  s = resetLine(s, sheet("s1"), 0);
  assert.equal(columnWidths(s, sheet("s1"), 1100)[1], SIDE_WIDTH);
  assert.equal("side" in getPlace(s, sheet("s1")), false);
  assert.deepEqual(columnWidths(setCount(s, sheet("s1"), 1), sheet("s1"), 700), [700]);
});

test("a sheet always keeps two thirds: the pane beside drags no wider than a third (BVJ, 2026-11-29)", () => {
  let s = openPlace(freshState(), sheet("s1"), { memberOf: ["c1"] });
  const room = 1100 - HANDLE;
  const third = Math.floor(room / 3);
  assert.equal(sideMax(room), third);
  assert.deepEqual(lineBounds(s, sheet("s1"), 0, 1100), { min: room - third, max: room - MIN_WIDTH, value: room - SIDE_WIDTH });
  s = dragLine(s, sheet("s1"), 0, -5000, 1100);
  assert.deepEqual(columnWidths(s, sheet("s1"), 1100), [room - third, third], "the line stops at a third");
  assert.equal(getPlace(s, sheet("s1")).side, third);
  assert.ok(columnWidths(s, sheet("s1"), 1100)[0] >= (2 * room) / 3 - 1, "the sheet keeps two thirds");
  // A wider pane kept from a wider window is held to the third of a narrower one.
  s = dragLine(s, sheet("s1"), 0, -5000, 1800);
  assert.equal(getPlace(s, sheet("s1")).side, Math.floor((1800 - HANDLE) / 3));
  assert.deepEqual(columnWidths(s, sheet("s1"), 1100), [room - third, third]);
  // Dragged the other way, the sheet can take all but the pane's floor.
  s = dragLine(s, sheet("s1"), 0, 5000, 1100);
  assert.deepEqual(columnWidths(s, sheet("s1"), 1100), [room - MIN_WIDTH, MIN_WIDTH]);
  // In a room under three panes' worth the floor wins: the pane beside keeps
  // its 280px and can't be dragged wider, and the sheet keeps the rest.
  s = dragLine(s, sheet("s1"), 0, -5000, 700);
  assert.deepEqual(columnWidths(s, sheet("s1"), 700), [700 - HANDLE - MIN_WIDTH, MIN_WIDTH]);
  assert.deepEqual(lineBounds(s, sheet("s1"), 0, 700), { min: 700 - HANDLE - MIN_WIDTH, max: 700 - HANDLE - MIN_WIDTH, value: 700 - HANDLE - MIN_WIDTH });
});

test("the Notebook and a collection keep the 280px floor alone: no third", () => {
  let s = openPlace(freshState(), NOTEBOOK);
  s = setCount(s, NOTEBOOK, 2, { available: 1100 });
  assert.deepEqual(lineBounds(s, NOTEBOOK, 0, 1100), { min: MIN_WIDTH, max: 1100 - HANDLE - MIN_WIDTH, value: (1100 - HANDLE) / 2 });
  s = dragLine(s, NOTEBOOK, 0, 5000, 1100);
  assert.deepEqual(columnWidths(s, NOTEBOOK, 1100), [1100 - HANDLE - MIN_WIDTH, MIN_WIDTH]);
});

test("the Notebook and a collection start half and half", () => {
  let s = openPlace(freshState(), collection("c1"));
  for (const ref of [NOTEBOOK, collection("c1")]) {
    const w = columnWidths(s, ref, 1000);
    assert.equal(w.length, 2);
    assert.ok(Math.abs(w[0] - w[1]) <= 1);
  }
  s = dragLine(s, NOTEBOOK, 0, 100, 1000);
  assert.ok(columnWidths(s, NOTEBOOK, 1000)[0] > columnWidths(s, NOTEBOOK, 1000)[1]);
  assert.equal(resetLine(s, NOTEBOOK, 0) !== s, true);
});

// ---- following ---------------------------------------------------------------------

test("followers follow the LIT tab that was there first, whichever the reader moves in, unless pinned (SD-34, Q198)", () => {
  let s = freshState({ passage: "john 3:16" });
  const p0 = s.scripture;
  const notes = p0.panes[1].tabs[0];
  const verse = p0.panes[1].tabs[2];
  const john = p0.panes[0].tabs[0].id;
  assert.equal(passageOf(p0, notes), "john 3:16");
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "luke 3:8" }, { pane: 0 });
  const luke = lastLit(s.scripture).id;
  assert.notEqual(luke, john);
  assert.deepEqual([leadLit(s.scripture).id, passageOf(s.scripture, notes)], [john, "john 3:16"], "a second LIT tab isn't the one followed");
  s = setFollowing(s, SCRIPTURE, notes.id, false);
  assert.deepEqual(findTab(s.scripture, notes.id).tab.pin, { at: "john 3:16" }, "pinned to the passage it is on");
  assert.ok(!isFollowing(findTab(s.scripture, notes.id).tab));
  s = setLitAt(s, SCRIPTURE, luke, "luke 4:1");
  assert.deepEqual([passageOf(s.scripture, verse), followedPassage(s.scripture)], ["john 3:16", "john 3:16"], "reading in the second moves nothing else");
  assert.equal(readingPassage(s.scripture), "luke 4:1", "though it is where the reader is");
  s = setLitAt(s, SCRIPTURE, john, "john 4:2");
  assert.equal(passageOf(s.scripture, verse), "john 4:2", "the others follow the first");
  assert.equal(passageOf(s.scripture, findTab(s.scripture, notes.id).tab), "john 3:16", "unchanged: pinned");
  assert.equal(followedPassage(s.scripture), "john 4:2");
  s = setFollowing(s, SCRIPTURE, notes.id, true);
  assert.equal(findTab(s.scripture, notes.id).tab.pin, undefined);
  assert.equal(passageOf(s.scripture, notes), "john 4:2");
  assert.equal(setFollowing(s, SCRIPTURE, notes.id, true), s, "already following");
  assert.equal(setFollowing(s, SCRIPTURE, luke, false), s, "a LIT tab doesn't follow");
  assert.equal(setFollowing(s, SCRIPTURE, "nope", false), s);
});

test("with two LIT tabs the one that was there first leads, until another is made the lead (Q198)", () => {
  let s = freshState({ passage: "john 3:16" });
  const john = s.scripture.panes[0].tabs[0].id;
  const notes = s.scripture.panes[1].tabs[0];
  const at = () => passageOf(s.scripture, notes);
  const lead = (...ids) => ids.map((id) => isLead(s.scripture, id));
  assert.deepEqual(lead(john), [null], "one LIT tab: nothing to choose between");
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "luke 3:8" }, { pane: 0 });
  const luke = lastLit(s.scripture).id;
  assert.deepEqual(lead(john, luke), [true, false], "one is on as the second opens, the one already there");
  assert.equal("lead" in s.scripture, false, "with nothing kept for it");
  const moved = moveTab(s, SCRIPTURE, john, 1);
  assert.equal(tabsOf(moved.scripture).findIndex((t) => t.tab.id === luke), 0, "the second now stands before it");
  assert.equal(isLead(moved.scripture, john), true, "but it was there first");
  for (const fresh of [true, false]) {
    const third = openThing(s, SCRIPTURE, { kind: "lit", at: "mark 1:1" }, { fresh });
    assert.equal(leadLit(third.scripture).id, john);
  }

  s = deepFreeze(setLead(s, SCRIPTURE, luke, true));
  assert.deepEqual(lead(john, luke), [false, true], "pressed on the other, it switches");
  assert.equal(at(), "luke 3:8", "at once");
  s = selectTab(s, SCRIPTURE, john);
  s = setLitAt(s, SCRIPTURE, john, "john 4:2");
  assert.equal(findTab(s.scripture, john).tab.at, "john 4:2", "the first keeps its own place");
  assert.deepEqual([s.scripture.lit, readingPassage(s.scripture)], [john, "john 4:2"], "and is where the reader is");
  assert.deepEqual([leadLit(s.scripture).id, at(), s.scripture.at], [luke, "luke 3:8", "luke 3:8"], "but the others stay with the lead");
  s = setLitAt(s, SCRIPTURE, luke, "luke 4:1");
  assert.equal(at(), "luke 4:1");
  // A passage asked for from elsewhere moves the lead, and a LIT tab opened at one is not followed.
  s = selectTab(s, SCRIPTURE, john);
  s = goTo(s, SCRIPTURE, "acts 2:1");
  assert.equal(findTab(s.scripture, luke).tab.at, "acts 2:1");
  assert.equal(s.scripture.panes[0].open, luke, "it comes forward");
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "mark 1:1" });
  assert.deepEqual([leadLit(s.scripture).id, at()], [luke, "acts 2:1"]);
  assert.deepEqual(roundTrip(s), s, "kept");

  assert.equal(setLead(s, SCRIPTURE, luke, true), s, "already");
  assert.equal(setLead(s, SCRIPTURE, john, false), s, "not the lead");
  assert.equal(setLead(s, SCRIPTURE, notes.id, true), s, "only a LIT tab can be");
  assert.equal(setLead(s, SCRIPTURE, "nope", true), s);
  const alone = freshState();
  assert.equal(setLead(alone, SCRIPTURE, alone.scripture.lit, true), alone, "one alone has nothing to choose");
  assert.equal(setLead(alone, SCRIPTURE, alone.scripture.lit, false), alone);
  s = setLead(s, SCRIPTURE, john, true);
  assert.deepEqual([leadLit(s.scripture).id, at()], [john, "john 4:2"], "and back");
});

test("closing the lead LIT tab leaves the one that was there first; closing the others keeps it for the next one opened (Q198)", () => {
  let s = freshState({ passage: "john 3:16" });
  const john = s.scripture.panes[0].tabs[0].id;
  const notes = s.scripture.panes[1].tabs[0];
  const at = () => passageOf(s.scripture, notes);
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "luke 3:8" }, { pane: 0 });
  const luke = s.scripture.lit;
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "acts 2:1" }, { pane: 0 });
  const acts = s.scripture.lit;
  // The lead by default, and one made so: closed, it leaves the first of those left.
  const first = closeTab(s, SCRIPTURE, john);
  assert.deepEqual([leadLit(first.scripture).id, passageOf(first.scripture, notes)], [luke, "luke 3:8"], "whichever was last moved in");
  const made = closeTab(setLead(s, SCRIPTURE, acts, true), SCRIPTURE, acts);
  assert.equal("lead" in made.scripture, false);
  assert.deepEqual([leadLit(made.scripture).id, passageOf(made.scripture, notes)], [john, "john 3:16"]);
  // The others closed: alone, Luke has nothing to be told from, and is the lead again beside another.
  s = setLead(s, SCRIPTURE, luke, true);
  s = closeTab(closeTab(s, SCRIPTURE, john), SCRIPTURE, acts);
  assert.equal(isLead(s.scripture, luke), null);
  assert.equal(at(), "luke 3:8");
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "acts 2:1" }, { pane: 0 });
  assert.equal(isLead(s.scripture, luke), true);
  assert.equal(at(), "luke 3:8");
  // The last LIT tab closed leaves its passage with the place.
  for (const { tab } of tabsOf(s.scripture).filter((t) => t.tab.kind === "lit")) s = closeTab(s, SCRIPTURE, tab.id);
  assert.equal(leadLit(s.scripture), null);
  assert.equal(at(), "acts 2:1");
  // A saved one that is no LIT tab of the place is dropped.
  let saved = openThing(freshState(), SCRIPTURE, { kind: "lit", at: "acts 2:1" });
  saved = JSON.parse(writeState(setLead(saved, SCRIPTURE, saved.scripture.lit, true)));
  assert.equal(readState(JSON.stringify(saved)).scripture.lead, saved.scripture.lit);
  for (const bad of [notes.id, "t99", 7, null, "off"]) {
    saved.scripture.lead = bad;
    assert.equal("lead" in readState(JSON.stringify(saved)).scripture, false, String(bad));
  }
});

test("“Lead” pressed on the one that leads turns following off, until one is pressed again (Q198)", () => {
  let s = freshState({ passage: "john 3:16" });
  const john = s.scripture.panes[0].tabs[0].id;
  const [notes, footnotes, verse, greek] = s.scripture.panes[1].tabs.map((x) => x.id);
  s = openThing(s, SCRIPTURE, { kind: "lit", at: "luke 3:8" }, { pane: 0 });
  const luke = s.scripture.lit;
  const tab = (id) => findTab(s.scripture, id).tab;
  const at = (...ids) => ids.map((id) => passageOf(s.scripture, tab(id)));
  s = setFollowing(s, SCRIPTURE, footnotes, false); // the reader's own pin
  s = setLitAt(s, SCRIPTURE, john, "john 4:2");
  s = selectTab(s, SCRIPTURE, luke);
  assert.equal(followingOff(s.scripture), false);

  s = deepFreeze(setLead(s, SCRIPTURE, john, false));
  assert.equal(followingOff(s.scripture), true);
  assert.deepEqual([john, luke].map((id) => isLead(s.scripture, id)), [false, false], "none leads");
  assert.deepEqual(at(notes, footnotes, verse, greek), ["john 4:2", "john 3:16", "john 4:2", "john 4:2"], "each stays where it was");
  s = setLitAt(s, SCRIPTURE, john, "john 5:1");
  s = setLitAt(s, SCRIPTURE, luke, "luke 5:1");
  assert.deepEqual(at(notes, footnotes, verse, greek), ["john 4:2", "john 3:16", "john 4:2", "john 4:2"], "whichever LIT tab moves");
  s = setPinnedAt(s, SCRIPTURE, verse, "john 4:9");
  assert.deepEqual(at(notes, footnotes, verse, greek), ["john 4:2", "john 3:16", "john 4:9", "john 4:2"], "and one moves only itself");
  for (const on of [true, false]) assert.equal(setFollowing(s, SCRIPTURE, notes, on), s, "“Follow reading” has nothing to follow");

  // What opens meanwhile starts where the reader is, and stays.
  s = openThing(s, SCRIPTURE, { kind: "verse" }, { fresh: true });
  const made = s.scripture.panes[s.scripture.working].tabs.at(-1).id;
  assert.deepEqual(at(made), ["luke 5:1"]);
  s = setLitAt(s, SCRIPTURE, luke, "luke 6:1");
  assert.deepEqual(at(made), ["luke 5:1"]);
  // A passage asked for elsewhere moves the LIT tab last moved in, and a Greek word the Greek tab with it.
  s = goTo(s, SCRIPTURE, "acts 2:1");
  assert.deepEqual([tab(luke).at, tab(john).at], ["acts 2:1", "john 5:1"]);
  const before = tabsOf(s.scripture).length;
  const word = arrive(s, parseAddress("/study", "?place=john-3:16&greek=16.7"));
  assert.equal(tabsOf(word.scripture).length, before, "with no second Greek tab");
  assert.deepEqual([findTab(word.scripture, greek).tab.pin, findTab(word.scripture, greek).tab.word], [{ at: "john 3:16", held: true }, { verse: 16, t: 7 }]);

  // Kept, and over the other LIT tab's closing, when the one left still offers it.
  assert.deepEqual(roundTrip(s), s, "kept");
  let one = closeTab(s, SCRIPTURE, luke);
  assert.deepEqual([followingOff(one.scripture), isLead(one.scripture, john)], [true, false]);
  one = setLead(one, SCRIPTURE, john, true);
  assert.deepEqual([followingOff(one.scripture), isLead(one.scripture, john), passageOf(one.scripture, findTab(one.scripture, notes).tab)], [false, null, "john 5:1"]);
  // With none left, and another opened, it is off still.
  one = closeTab(closeTab(s, SCRIPTURE, luke), SCRIPTURE, john);
  one = openThing(one, SCRIPTURE, { kind: "lit", at: "mark 1:1" });
  assert.deepEqual([leadLit(one.scripture).at, isLead(one.scripture, one.scripture.lit), passageOf(one.scripture, findTab(one.scripture, notes).tab)], ["mark 1:1", false, "john 4:2"]);

  // On again, for either: all follow it but the one the reader pinned.
  s = setLead(s, SCRIPTURE, luke, true);
  assert.deepEqual(at(notes, footnotes, verse, greek, made), ["acts 2:1", "john 3:16", "acts 2:1", "acts 2:1", "acts 2:1"]);
  assert.deepEqual(tabsOf(s.scripture).filter((x) => x.tab.pin).map((x) => [x.tab.id, x.tab.pin]), [[footnotes, { at: "john 3:16" }]]);
});

test("a saved place's tabs are held while following is off, and only then (Q198)", () => {
  let s = openThing(freshState({ passage: "john 3:16" }), SCRIPTURE, { kind: "lit", at: "luke 3:8" }, { pane: 0 });
  const john = leadLit(s.scripture).id;
  const notes = s.scripture.panes[1].tabs[0].id;
  const off = JSON.parse(writeState(setLead(s, SCRIPTURE, john, false)));
  const read = (v) => findTab(readState(JSON.stringify(v)).scripture, notes).tab.pin;
  assert.deepEqual(read(off), { at: "john 3:16", held: true });
  const tab = off.scripture.panes[1].tabs[0];
  delete tab.pin;
  assert.deepEqual(read(off), { at: "luke 3:8", held: true }, "one that isn't is, at the LIT tab last moved in");
  tab.pin = { at: "acts 2:1" };
  assert.deepEqual(read(off), { at: "acts 2:1" }, "the reader's own pin is theirs");
  tab.pin = { at: "acts 2:1", held: "yes" };
  assert.deepEqual(read(off), { at: "acts 2:1" });
  tab.pin = { at: "acts 2:1", held: true };
  off.scripture.lead = john;
  assert.equal(read(off), undefined, "with one that leads, none is");
});

test("with no LIT tab the place's own passage is followed, set with the picker", () => {
  let s = freshState();
  s = closeTab(s, SCRIPTURE, s.scripture.panes[0].tabs[0].id);
  s = setPlacePassage(s, SCRIPTURE, "romans 8");
  assert.equal(followedPassage(s.scripture), "romans 8");
  assert.equal(passageOf(s.scripture, s.scripture.panes[1].tabs[0]), "romans 8");
  assert.equal(setPlacePassage(s, SCRIPTURE, "romans 8"), s);
  assert.equal(setPlacePassage(s, SCRIPTURE, "junk"), s);
  assert.equal(setLitAt(s, SCRIPTURE, s.scripture.panes[1].tabs[0].id, "romans 8:1"), s, "only a LIT tab is moved");
});

test("a LIT tab's marks (E108), Notes' scope, and the Greek's word stay with their tab", () => {
  let s = freshState();
  const lit = s.scripture.panes[0].tabs[0].id;
  s = setTabMark(s, SCRIPTURE, lit, "fn", false);
  s = setTabMark(s, SCRIPTURE, lit, "terms", false);
  assert.deepEqual(tabHides(findTab(s.scripture, lit).tab), ["fn", "terms"]);
  assert.equal(setTabMark(s, SCRIPTURE, lit, "fn", false), s);
  assert.equal(setTabMark(s, SCRIPTURE, lit, "bogus", false), s);
  s = setTabMark(setTabMark(s, SCRIPTURE, lit, "fn", true), SCRIPTURE, lit, "terms", true);
  assert.equal("hide" in findTab(s.scripture, lit).tab, false);
  const notes = s.scripture.panes[1].tabs[0].id;
  assert.equal(setTabMark(s, SCRIPTURE, notes, "fn", false), s);
  s = setTabScope(s, SCRIPTURE, notes, "chapter");
  assert.equal(findTab(s.scripture, notes).tab.scope, "chapter");
  assert.equal("scope" in findTab(setTabScope(s, SCRIPTURE, notes, "everything").scripture, notes).tab, false);
  const greek = s.scripture.panes[1].tabs[3].id;
  s = setGreekWord(s, SCRIPTURE, greek, { verse: 16, t: 7 });
  assert.deepEqual(findTab(s.scripture, greek).tab.word, { verse: 16, t: 7 });
  assert.equal(setGreekWord(s, SCRIPTURE, greek, { verse: 0, t: 1 }), s);
  assert.equal("word" in findTab(setGreekWord(s, SCRIPTURE, greek, null).scripture, greek).tab, false);
  assert.deepEqual(roundTrip(s), s);
});

// ---- search, Open in Scripture, going to a passage ----------------------------------

test("the header's search: Scripture, the Notebook, a sheet, a collection, the Trash (SE rules)", () => {
  let s = searchFromHeader(freshState());
  assert.equal(tabsOf(s.scripture).filter((t) => t.tab.kind === "search").length, 1);
  assert.equal(s.scripture.panes[1].tabs.at(-1).kind, "search", "in the working pane");
  assert.equal(searchFromHeader(s).scripture.panes[1].tabs.length, s.scripture.panes[1].tabs.length, "brings it forward");
  s = openPlace(s, NOTEBOOK);
  s = setCount(s, NOTEBOOK, 1);
  s = searchFromHeader(s);
  const nb = getPlace(s, NOTEBOOK);
  assert.equal(nb.count, 2, "makes the second pane");
  assert.equal(findTab(nb, nb.panes[0].open).tab.kind, "search");
  s = openPlace(s, sheet("s1"));
  s = searchFromHeader(s);
  assert.equal(getPlace(s, sheet("s1")).count, 2);
  assert.deepEqual(s.open, sheet("s1"));
  s = openPlace(s, TRASH);
  s = searchFromHeader(s);
  assert.deepEqual(s.open, SCRIPTURE, "from the Trash, Search opens in Scripture");
  for (const list of [SHEET_LIST, COLLECTION_LIST, LABEL_LIST]) {
    s = searchFromHeader(openPlace(s, list));
    assert.deepEqual(s.open, SCRIPTURE, `from ${list.kind}, Search opens in Scripture`);
  }
});

test("Open in Scripture opens the thing there", () => {
  let s = openPlace(freshState(), collection("c1"));
  s = openInScripture(s, { kind: "footnotes" });
  assert.deepEqual(s.open, SCRIPTURE);
  s = openInScripture(s, { kind: "lit", at: "mark 4" });
  assert.equal(lastLit(s.scripture).at, "mark 4");
});

test("going to a passage moves the LIT tab beside the Notebook, or opens one and the second pane (Notebook rule)", () => {
  let s = goTo(freshState(), NOTEBOOK, "luke 3:8");
  const nb = getPlace(s, NOTEBOOK);
  assert.equal(nb.panes[0].tabs[0].at, "luke 3:8");
  assert.equal(nb.at, "luke 3:8");
  s = openPlace(s, sheet("s1"));
  s = goTo(s, sheet("s1"), "luke 3:8");
  const p = getPlace(s, sheet("s1"));
  assert.equal(p.count, 2);
  assert.equal(leadLit(p).at, "luke 3:8");
  assert.equal(goTo(s, SCRIPTURE, "junk"), s);
  assert.equal(goTo(s, TRASH, "luke 3"), s);
});

test("a row's press takes the LIT tab beside the list: moved from a shared pane, else forward where it is", () => {
  let s = openThing(freshState(), SCRIPTURE, { kind: "search" }, { pane: 0 });
  const [lit, search] = s.scripture.panes[0].tabs.map((t) => t.id);
  const moved = goToBeside(s, SCRIPTURE, "luke 3:8", search, { shown: 2, fits: 3 });
  assert.deepEqual(kinds(moved.scripture.panes[0]), ["search"], "it leaves the list's pane");
  assert.equal(moved.scripture.panes[0].open, search, "the list stays in view");
  assert.equal(moved.scripture.panes[1].tabs.at(-1).id, lit);
  assert.equal(moved.scripture.panes[1].open, lit, "and shows in the pane beside");
  assert.equal(findTab(moved.scripture, lit).tab.at, "luke 3:8");
  assert.equal(moved.scripture.at, "luke 3:8");
  assert.equal(moved.scripture.lit, lit);
  assert.equal(moved.scripture.working, s.scripture.working, "the working pane stays");
  const narrow = goToBeside(s, SCRIPTURE, "luke 3:8", search, { shown: 1, fits: 1 });
  assert.equal(narrow.scripture.panes[0].open, lit, "drawn as one pane, it comes forward over the list");
  assert.deepEqual(kinds(narrow.scripture.panes[0]), ["lit", "search"]);
  const right = moveTab(s, SCRIPTURE, search, 1);
  const apart = goToBeside(right, SCRIPTURE, "mark 2", search, { shown: 2 });
  assert.deepEqual(apart.scripture.panes.map(kinds), right.scripture.panes.map(kinds), "in a pane of its own it only moves");
  assert.equal(findTab(apart.scripture, lit).tab.at, "mark 2");
  const both = moveTab(moveTab(s, SCRIPTURE, search, 1), SCRIPTURE, lit, 1);
  const lastPane = goToBeside(both, SCRIPTURE, "mark 2", search, { shown: 2 });
  assert.equal(lastPane.scripture.panes[0].open, lit, "beside the last pane is the one before");
  assert.equal(lastPane.scripture.panes[1].open, search);
  assert.equal(goToBeside(s, SCRIPTURE, "junk", search), s);
  assert.equal(goToBeside(s, TRASH, "luke 3", search), s);
});

test("with one pane, a row's press opens the second where two fit (the record's rule)", () => {
  let s = setCount(freshState(), SCRIPTURE, 1);
  s = openThing(s, SCRIPTURE, { kind: "search" });
  const search = s.scripture.panes[0].tabs.at(-1).id;
  const lit = s.scripture.panes[0].tabs[0].id;
  const two = goToBeside(s, SCRIPTURE, "luke 3", search, { shown: 1, fits: 2 });
  assert.equal(two.scripture.count, 2);
  assert.deepEqual(two.scripture.panes[1].tabs.map((t) => t.id), [lit]);
  assert.equal(two.scripture.panes[0].open, search);
  assert.equal(two.scripture.working, 0);
  const one = goToBeside(s, SCRIPTURE, "luke 3", search, { shown: 1, fits: 1 });
  assert.equal(one.scripture.count, 1, "no room for two: it comes forward");
  assert.equal(one.scripture.panes[0].open, lit);
  const none = goToBeside(closeTab(s, SCRIPTURE, lit), SCRIPTURE, "luke 3", search, { shown: 1, fits: 2 });
  const opened = leadLit(none.scripture);
  assert.equal(opened.at, "luke 3", "with no LIT tab one opens");
  assert.equal(findTab(none.scripture, opened.id).pane, 1, "beside the list too");
  assert.equal(none.scripture.panes[0].open, search);
});

test("showing a tab beside another: the Footnotes tab beside the LIT tab whose letter asked", () => {
  const s = setCount(freshState(), SCRIPTURE, 1);
  const [lit, , footnotes] = s.scripture.panes[0].tabs.map((t) => t.id);
  assert.equal(s.scripture.panes[0].open, lit);
  const two = showBeside(s, SCRIPTURE, footnotes, lit, { shown: 1, fits: 2 });
  assert.equal(two.scripture.count, 2);
  assert.equal(two.scripture.panes[1].open, footnotes);
  assert.equal(two.scripture.panes[0].open, lit, "the text stays in view");
  const over = showBeside(s, SCRIPTURE, footnotes, lit, { shown: 1, fits: 1 });
  assert.equal(over.scripture.panes[0].open, footnotes);
  const apart = freshState();
  const fn = apart.scripture.panes[1].tabs[1].id;
  const forward = showBeside(apart, SCRIPTURE, fn, apart.scripture.panes[0].tabs[0].id, { shown: 2 });
  assert.equal(forward.scripture.panes[1].open, fn, "in another pane it comes forward there");
  assert.equal(showBeside(forward, SCRIPTURE, fn, apart.scripture.panes[0].tabs[0].id, { shown: 2 }), forward, "already in view: unchanged");
  assert.equal(showBeside(s, SCRIPTURE, "t999", lit), s);
});

test("a Search tab keeps its question and the tab of results chosen in it (Q211)", () => {
  let s = searchFromHeader(freshState());
  const id = tabsOf(s.scripture).find((t) => t.tab.kind === "search").tab.id;
  s = setTabQuery(s, SCRIPTURE, id, { q: "  love one another ", tab: "glossary" });
  assert.deepEqual(findTab(s.scripture, id).tab.query, { q: "love one another", tab: "glossary" });
  assert.deepEqual(roundTrip(s), s, "kept over a reload");
  assert.equal(setTabQuery(s, SCRIPTURE, id, { q: "love one another", tab: "glossary" }), s, "the same question changes nothing");
  assert.deepEqual(findTab(setTabQuery(s, SCRIPTURE, id, { q: "love", tab: "bogus" }).scripture, id).tab.query, { q: "love" }, "a tab /search hasn't is dropped");
  assert.deepEqual(findTab(setTabQuery(s, SCRIPTURE, id, { q: "", tab: "greek" }).scripture, id).tab.query, { q: "", tab: "greek" }, "a tab chosen before typing");
  assert.equal(findTab(setTabQuery(s, SCRIPTURE, id, { q: "x".repeat(QUERY_MAX) }).scripture, id).tab.query.q.length, QUERY_MAX);
  for (const gone of [null, {}, { q: "x".repeat(QUERY_MAX + 1) }, "love"]) {
    assert.equal("query" in findTab(setTabQuery(s, SCRIPTURE, id, gone).scripture, id).tab, false, `${JSON.stringify(gone)?.slice(0, 20)} keeps nothing`);
  }
  const lit = s.scripture.panes[0].tabs[0].id;
  assert.equal(setTabQuery(s, SCRIPTURE, lit, { q: "love" }), s, "only a Search tab keeps one");
  const saved = JSON.parse(writeState(s));
  const tabOf = (st, tabId) => st.scripture.panes.flatMap((p) => p.tabs).find((t) => t.id === tabId);
  tabOf(saved, id).query = { q: 5, tab: "keyword", extra: "<b>" };
  tabOf(saved, lit).query = { q: "love" };
  const read = readState(saved);
  assert.deepEqual(findTab(read.scripture, id).tab.query, { q: "", tab: "keyword" }, "a saved one is read through the same check");
  assert.equal("query" in findTab(read.scripture, lit).tab, false);
  tabOf(saved, id).query = { q: "x".repeat(QUERY_MAX + 1), tab: "keyword" };
  assert.equal("query" in findTab(readState(saved).scripture, id).tab, false, "too long is not kept");
});

// ---- addresses and arrival -----------------------------------------------------------

test("an address names a place and an arrival", () => {
  assert.deepEqual(parseAddress("/study", "?place=romans-8"), { place: SCRIPTURE, at: "romans 8", greek: null, start: null });
  assert.deepEqual(parseAddress("/study/", "?place=john-3:16&greek=16.7"), { place: SCRIPTURE, at: "john 3:16", greek: { verse: 16, t: 7 }, start: null });
  assert.equal(parseAddress("/study", "?greek=16.7").greek, null, "a word needs a passage");
  assert.deepEqual(parseAddress("/elsewhere", "?place=romans-8", { studyPath: "/elsewhere" }).place, SCRIPTURE, "the page's path is one argument");
  assert.deepEqual(parseAddress("/desk", "?place=romans-8"), { place: null, at: null, greek: null, start: null }, "/desk is no address since Phase 9c (ST-12)");
  assert.deepEqual(parseAddress("/study", "?place=romans-8&layout=reading").at, "romans 8", "an old Reading link opens the passage");
  assert.deepEqual(parseAddress("/notebook", "").place, NOTEBOOK);
  assert.deepEqual(parseAddress("/sheets/", "?id=abc-123").place, sheet("abc-123"));
  assert.deepEqual(parseAddress("/sheets", ""), { place: SHEET_LIST, at: null, greek: null, start: null }, "the old list is the list place (11d)");
  assert.deepEqual(parseAddress("/collections", "?id=c_9").place, collection("c_9"));
  assert.deepEqual(parseAddress("/collections", "").place, COLLECTION_LIST);
  assert.deepEqual(parseAddress("/sheets", "?id=<script>").place, SHEET_LIST, "an id that isn't one names the list");
  assert.equal(parseAddress("/sheets/", "?new").start, "new", "the old New sheet… address");
  assert.equal(parseAddress("/sheets/", "?id=s1&new").start, null, "only a list starts a new one");
  // A sheet presents on arrival: Study's own word, and the old page's view (11d).
  assert.equal(parseAddress("/study/", "?sheet=s1&present").start, "present");
  assert.equal(parseAddress("/sheets/", "?id=s1&view=present").start, "present", "the old present mode's address");
  assert.equal(parseAddress("/sheets/", "?id=s1&view=presenter").start, null, "the presenter's window is no arrival");
  assert.equal(parseAddress("/study/", "?sheet=s1&view=present").start, null, "Study's word is present, the old page's view=present");
  assert.equal(parseAddress("/sheets/", "?id=s1&present").start, null, "and the old page never had present");
  assert.equal(parseAddress("/study/", "?sheets&present").start, null, "only a sheet presents");
  // Parts just put on a sheet, which it opens at (/search's "Open sheet," E298).
  assert.deepEqual(parseAddress("/study/", "?sheet=s1&part=p1").parts, ["p1"]);
  assert.deepEqual(parseAddress("/study/", "?sheet=s1&part=p1&part=p9&part=p5").parts, ["p1", "p9"], "the first and the last at most");
  assert.deepEqual(parseAddress("/study/", "?sheet=s1&part=<x>&part=p2").parts, ["p2"], "an id that isn't one is dropped");
  assert.equal(parseAddress("/study/", "?sheet=s1").parts, undefined, "none named, none read");
  assert.equal(parseAddress("/study/", "?notebook&part=p1").parts, undefined, "only a sheet has parts");
  assert.equal(parseAddress("/study/", "?present").start, null, "Scripture presents nothing");
  assert.deepEqual(parseAddress("/study", "?sheets").place, SHEET_LIST, "the list of sheets in Study (11d)");
  assert.deepEqual(parseAddress("/study/", "?collections&new"), { place: COLLECTION_LIST, at: null, greek: null, start: "new" });
  assert.deepEqual(parseAddress("/study/", "?labels&new"), { place: LABEL_LIST, at: null, greek: null, start: null }, "the page of labels starts nothing (E338)");
  assert.deepEqual(parseAddress("/study", "?trash&sheets").place, TRASH, "the Trash comes before the lists");
  assert.equal(parseAddress("/study", "?new").start, null, "Scripture starts nothing");
  assert.equal(parseAddress("/study", "?sheet=s1").place.id, "s1");
  assert.equal(parseAddress("/study", "?collection=c1").place.kind, "collection");
  assert.deepEqual(parseAddress("/study", "?notebook").place, NOTEBOOK, "the Notebook's own address in Study (9d)");
  assert.deepEqual(parseAddress("/study/", "?trash&place=john-3").place, TRASH);
  assert.deepEqual(parseAddress("/study", "?sheet=s1&notebook").place, sheet("s1"), "a sheet's id comes first");
  assert.deepEqual(parseAddress("/study", "?sheet=<x>&notebook").place, NOTEBOOK, "an id that isn't one names no sheet");
  assert.deepEqual(parseAddress("/about", "?place=john-3"), { place: null, at: null, greek: null, start: null });
  assert.equal(parseAddress(undefined, undefined).place, null);
});

test("each place has its own address in Study, which parseAddress reads back (9d, ST-06)", () => {
  assert.equal(placeAddress(SCRIPTURE), "/study/");
  assert.equal(placeAddress(NOTEBOOK), "/study/?notebook");
  assert.equal(placeAddress(TRASH), "/study/?trash");
  assert.equal(placeAddress(sheet("s-1")), "/study/?sheet=s-1");
  assert.equal(placeAddress(collection("c_9")), "/study/?collection=c_9");
  assert.equal(placeAddress(SHEET_LIST), "/study/?sheets");
  assert.equal(placeAddress(COLLECTION_LIST), "/study/?collections");
  assert.equal(placeAddress(LABEL_LIST), "/study/?labels");
  assert.equal(placeAddress(sheet("<x>")), "/study/", "not a place: Scripture's");
  assert.equal(placeAddress(null), "/study/");
  assert.equal(placeAddress({ kind: "nowhere" }), "/study/");
  assert.equal(placeAddress(NOTEBOOK, { studyPath: "/elsewhere/" }), "/elsewhere/?notebook", "the page's path is one argument");
  for (const ref of [SCRIPTURE, NOTEBOOK, TRASH, SHEET_LIST, COLLECTION_LIST, LABEL_LIST, sheet("s1"), collection("c1")]) {
    const url = new URL(placeAddress(ref), "https://x.test");
    assert.deepEqual(parseAddress(url.pathname, url.search).place, ref, ref.kind);
  }
});

test("samePlace and withPlace: a place by its kind and id, and its state put back", () => {
  assert.equal(samePlace(sheet("a"), sheet("a")), true);
  assert.equal(samePlace(sheet("a"), sheet("b")), false);
  assert.equal(samePlace(sheet("a"), collection("a")), false);
  assert.equal(samePlace(SCRIPTURE, { kind: "scripture", id: null }), true);
  assert.equal(samePlace(SCRIPTURE, null), false);
  const s = deepFreeze(openPlace(freshState(), sheet("s1"), { memberOf: ["c1"] }));
  const narrowed = withPlace(s, null, { ...getPlace(s), count: 1 });
  assert.equal(getPlace(narrowed).count, 1, "the open place by default");
  assert.equal(getPlace(s).count, 2, "the state given is unchanged");
  assert.equal(narrowed.scripture, s.scripture, "the other places are the same objects");
  assert.equal(withPlace(s, NOTEBOOK, { ...s.notebook, count: 1 }).notebook.count, 1);
  assert.equal(columnWidths(narrowed, null, 1200).length, 1, "the widths read the place put back");
});

test("setTabRecord: the sheet or collection a tab beside a sheet shows, kept", () => {
  let s = deepFreeze(openPlace(freshState(), sheet("s1"), { memberOf: ["c1"] }));
  const tabOf = (st, kind) => tabsOf(getPlace(st)).find((t) => t.tab.kind === kind).tab;
  const col = tabOf(s, "collection");
  assert.equal(col.collection, "c1");
  s = setTabRecord(s, null, col.id, "c2");
  assert.equal(tabOf(s, "collection").collection, "c2");
  assert.equal(roundTrip(s).sheets[0].panes[0].tabs.find((t) => t.kind === "collection").collection, "c2", "kept over a reload");
  assert.equal(setTabRecord(s, null, col.id, "c2"), s, "the same record changes nothing");
  assert.equal(setTabRecord(s, null, col.id, "no good!"), s, "an id that isn't one");
  assert.equal(setTabRecord(s, null, col.id, null), s, "the list (null) isn't kept");
  s = openThing(s, null, { kind: "sheet", sheet: "s2" });
  const other = tabOf(s, "sheet");
  assert.equal(setTabRecord(s, null, other.id, "s1"), s, "never the sheet it stands beside");
  assert.equal(tabOf(setTabRecord(s, null, other.id, "s3"), "sheet").sheet, "s3");
  const lit = tabOf(s, "lit");
  assert.equal(setTabRecord(s, null, lit.id, "s3"), s, "another kind");
});

test("a Greek word's link (greekHref, greekWordHref) is an address parseAddress reads", () => {
  const word = { book: "john", chapter: 3, verse: 16, t: 7 };
  assert.equal(greekWordHref(word), greekHref(word), "the light builder and greekHref are one address");
  const url = new URL(greekHref(word), "https://x.test");
  assert.equal(url.pathname, "/study/");
  assert.deepEqual(parseAddress(url.pathname, url.search), { place: SCRIPTURE, at: "john 3:16", greek: { verse: 16, t: 7 }, start: null });
  // The word's verse is its own, whatever verse the place names (desk-page.js).
  assert.deepEqual(parseAddress("/study", "?place=1john-4:8&greek=10.2").greek, { verse: 10, t: 2 });
  for (const search of ["?place=john-3", "?place=john-3&greek=16", "?place=john-3&greek=x.7", "?place=genesis-1&greek=1.1", "?place=john-3&greek="]) {
    assert.equal(parseAddress("/study", search).greek, null, search);
  }
});

test("arrival at a passage moves the LIT tab, or opens one; the places keep their own", () => {
  let s = arrive(freshState(), parseAddress("/study", "?place=romans-8"));
  assert.equal(leadLit(s.scripture).at, "romans 8");
  assert.equal(s.scripture.at, "romans 8");
  assert.equal(tabsOf(s.scripture).filter((t) => t.tab.kind === "lit").length, 1);
  s = arrive(s, parseAddress("/notebook", "?place=luke-3"));
  assert.deepEqual(s.open, NOTEBOOK);
  assert.equal(leadLit(getPlace(s, NOTEBOOK)).at, "luke 3");
  assert.equal(leadLit(s.scripture).at, "romans 8", "Scripture is as it was");
  s = arrive(s, parseAddress("/sheets", "?id=s1"), { memberOf: ["c1"] });
  assert.deepEqual(s.open, sheet("s1"));
  s = arrive(s, parseAddress("/collections", "?id=c1"));
  assert.deepEqual(s.open, collection("c1"));
  assert.deepEqual(arrive(s, parseAddress("/sheets", "")).open, SHEET_LIST, "the old list's address is the list's place (11d)");
  assert.equal(arrive(s, parseAddress("/about", "")), s, "an address that names no place changes nothing");
  assert.equal(arrive(s, null), s);
});

test("arrival at a Greek word: the verse, and the Greek tab at the word", () => {
  let s = arrive(freshState(), parseAddress("/study", "?place=john-3:16&greek=16.7"));
  assert.equal(passageOf(s.scripture, s.scripture.panes[1].tabs[3]), "john 3:16");
  const greek = s.scripture.panes[1].tabs[3];
  assert.deepEqual(greek.word, { verse: 16, t: 7 });
  assert.equal(s.scripture.panes[1].open, greek.id);
  assert.equal(tabsOf(s.scripture).filter((t) => t.tab.kind === "greek").length, 1);
  // Pinned Greek tabs stay; a following one is added.
  let p = setFollowing(freshState(), SCRIPTURE, freshState().scripture.panes[1].tabs[3].id, false);
  p = arrive(p, parseAddress("/study", "?place=john-3:16&greek=2.1"));
  assert.equal(tabsOf(p.scripture).filter((t) => t.tab.kind === "greek").length, 2);
  // The Notebook holds the Greek; a sheet does not.
  const nb = arrive(freshState(), parseAddress("/notebook", "?place=john-3:16&greek=16.7"));
  assert.deepEqual(tabsOf(getPlace(nb, NOTEBOOK)).find((t) => t.tab.kind === "greek").tab.word, { verse: 16, t: 7 });
  const sh = arrive(freshState(), { place: sheet("s1"), at: "john 3:16", greek: { verse: 16, t: 7 } });
  assert.equal(tabsOf(getPlace(sh, sheet("s1"))).some((t) => t.tab.kind === "greek"), false);
});

// ---- the saved state --------------------------------------------------------------------

test("the key is the old layout's, named in /privacy", () => {
  assert.equal(STATE_KEY, "lit-desk-layout");
});

test("junk reads as a new reader's state, and never throws", () => {
  const fresh = freshState();
  for (const junk of [null, undefined, "", "   ", "null", "[]", "42", '"x"', "{", "{}", '{"v":2}', '{"v":1}', '{"last":null}', "[1,2]", true, 7, {}, [], { v: 2, open: {} }]) {
    assert.deepEqual(readState(junk), fresh, String(JSON.stringify(junk)));
  }
});

test("a state survives a save and a read unchanged", () => {
  let s = freshState({ passage: "john 3:16" });
  s = setCount(s, SCRIPTURE, 3);
  s = openThing(s, SCRIPTURE, { kind: "search" }, { pane: 2 });
  s = dragLine(s, SCRIPTURE, 0, 90, 1300);
  s = openPlace(s, sheet("s1"), { memberOf: ["c1"] });
  s = dragLine(s, sheet("s1"), 0, -40, 1300);
  s = openPlace(s, collection("c1"));
  s = openPlace(s, TRASH);
  assert.deepEqual(roundTrip(s), s);
  assert.deepEqual(JSON.parse(writeState(s)), JSON.parse(JSON.stringify(s)));
  assert.equal(typeof writeState(s), "string");
  assert.deepEqual(readState(JSON.parse(writeState(s))), s);
});

test("the sidebar's fold is kept with the state, and only while it is folded (SD-46)", () => {
  const open = freshState();
  assert.equal("folded" in open, false, "a new reader's sidebar is open");
  const folded = setFolded(open, true);
  assert.equal(folded.folded, true);
  assert.equal(setFolded(folded, true), folded, "folding a folded sidebar changes nothing");
  assert.equal(setFolded(open, false), open);
  assert.deepEqual(roundTrip(folded), folded, "a reload finds it folded");
  assert.equal(JSON.parse(writeState(folded)).folded, true);
  const again = setFolded(folded, false);
  assert.equal("folded" in again, false, "open again, the state keeps no field");
  assert.deepEqual(again, open);
  assert.equal("folded" in JSON.parse(writeState(again)), false);
  // Anything but true is an open sidebar.
  for (const junk of [false, "true", 1, null, {}, []]) {
    assert.equal("folded" in checkState({ ...open, folded: junk }), false, JSON.stringify(junk));
  }
  assert.equal(checkState({ ...open, folded: true }).folded, true);
  // Kept by the other changes: the panes' own moves never unfold it.
  assert.equal(setCount(folded, SCRIPTURE, 3).folded, true);
});

test("a saved state is repaired: counts, widths, kinds, repeats, and ids", () => {
  const good = freshState();
  const bad = JSON.parse(JSON.stringify(good));
  bad.scripture.panes.push(...Array.from({ length: 5 }, () => ({ tabs: [{ id: "t50", kind: "search" }], open: "t50" })));
  bad.scripture.working = 99;
  bad.scripture.widths = { 2: [0, 1], 3: [1, 1, 1], 9: [1] };
  bad.scripture.lit = "t999";
  bad.notebook.panes[0].tabs.push({ id: "t30", kind: "mine" }, { id: "x", kind: "lit" }, { id: "t31", kind: "sheet", sheet: "s" }, null, 4);
  bad.notebook.count = 7;
  bad.sheets = [{ id: "s1", panes: [{ tabs: [{ id: "t1", kind: "greek" }, { id: "t2", kind: "sheet", sheet: "s1" }, { id: "t3", kind: "sheet", sheet: "s2" }], open: "t9" }], count: 2, side: 5 }, { id: "bad id" }, { id: "s1" }];
  bad.open = { kind: "sheet", id: "gone" };
  const fixed = checkState(bad);
  assert.equal(fixed.scripture.panes.length, 3);
  assert.equal(fixed.scripture.count, 3);
  assert.equal(fixed.scripture.working, 0);
  assert.equal(fixed.scripture.lit, null, "a lead that isn't a LIT tab is dropped");
  assert.equal(fixed.scripture.panes[2].tabs.length, 1, "repeated ids are dropped");
  assert.deepEqual(fixed.scripture.widths, {}, "even widths and bad ones are not kept");
  assert.deepEqual(kinds(fixed.notebook.panes[0]), ["lit", "verse"], "the Notebook shows no Notes, and ids must be well formed");
  assert.equal(fixed.notebook.count, 2);
  assert.equal(fixed.sheets.length, 1);
  assert.deepEqual(kinds(fixed.sheets[0].panes[0]), ["sheet"], "Greek is not beside a sheet, nor a sheet beside itself");
  assert.equal(fixed.sheets[0].panes[0].open, fixed.sheets[0].panes[0].tabs[0].id);
  assert.equal(fixed.sheets[0].side, MIN_WIDTH);
  assert.deepEqual(fixed.open, SCRIPTURE);
  assert.deepEqual(checkState(fixed), fixed, "repair is idempotent");
  assert.deepEqual(checkState(null), freshState());
  assert.deepEqual(checkState({ scripture: { panes: [] } }), freshState());
});

// ---- migrating today's layouts (SD-63, RP-41 to RP-43, SD-62) ---------------------------------

const leaf = (id, kind, more = {}) => ({ pane: { id, kind, pin: null, ...more } });
const cols = (...children) => ({ split: "columns", children });
const rows = (...children) => ({ split: "rows", children });
const saved = (layout) => JSON.stringify({ v: 1, start: "last", last: layout, mine: null });
const shape = (s) => s.scripture.panes.map((p) => p.tabs.map((t) => t.kind));

const OLD = [
  {
    name: "the original: the LIT beside My Notes",
    old: { root: { split: "columns", sizes: [0.6, 0.4], children: [leaf("p1", "lit", { at: "john 3:16" }), leaf("p2", "mine")] }, active: "p1", place: "john 3:16" },
    expect: { panes: [["lit"], ["mine"]], at: "john 3:16", widths: { 2: [0.6, 0.4] }, working: 0 },
  },
  {
    name: "three columns with sizes",
    old: { root: { split: "columns", sizes: [0.5, 0.25, 0.25], children: [leaf("p1", "lit"), leaf("p2", "greek"), leaf("p3", "verse")] }, active: "p1" },
    expect: { panes: [["lit"], ["greek"], ["verse"]], widths: { 3: [0.5, 0.25, 0.25] } },
  },
  {
    name: "rows flatten in reading order, top to bottom",
    old: { root: rows(leaf("p1", "lit"), leaf("p2", "verse")), active: "p1" },
    expect: { panes: [["lit"], ["verse"]], widths: {} },
  },
  {
    name: "one beside two stacked reads left to right, then down",
    old: { root: cols(leaf("p1", "lit"), rows(leaf("p2", "greek"), leaf("p3", "footnotes"))), active: "p1" },
    expect: { panes: [["lit"], ["greek"], ["footnotes"]], widths: {} },
  },
  {
    name: "four panes: the fourth's tab joins the third",
    old: { root: cols(leaf("p1", "lit"), leaf("p2", "mine"), leaf("p3", "verse"), leaf("p4", "greek")), active: "p1" },
    expect: { panes: [["lit"], ["mine"], ["verse", "greek"]], widths: {} },
  },
  {
    name: "a two by two grid",
    old: { root: cols(rows(leaf("p1", "lit"), leaf("p2", "mine")), rows(leaf("p3", "verse"), leaf("p4", "search"))), active: "p3" },
    expect: { panes: [["lit"], ["mine"], ["verse", "search"]] },
  },
  {
    name: "retired kinds: kept is Notes, intro is This verse (with its pin)",
    old: { root: cols(leaf("p1", "lit"), leaf("p2", "kept"), { pane: { id: "p3", kind: "intro", pin: { at: "romans 8" } } }), active: "p1" },
    expect: { panes: [["lit"], ["mine"], ["verse"]], pin: { pane: 2, at: "romans 8" } },
  },
  {
    name: "pins and a LIT pane's own place stay with their tabs",
    old: { root: cols(leaf("p1", "lit", { at: "luke 3:8" }), { pane: { id: "p2", kind: "greek", pin: { at: "mark 1:1" } } }, leaf("p3", "lit", { at: "acts 2" })), active: "p3", place: "acts 2" },
    expect: { panes: [["lit"], ["greek"], ["lit"]], pin: { pane: 1, at: "mark 1:1" }, at: "acts 2", lead: 2, working: 2, litAt: ["luke 3:8", undefined, "acts 2"] },
  },
  {
    name: "E108's per-pane marks and a Notes pane's scope",
    old: { root: cols(leaf("p1", "lit", { hide: ["fn", "terms", "bogus"] }), leaf("p2", "mine", { scope: "chapter" })), active: "p1" },
    expect: { panes: [["lit"], ["mine"]], hide: ["fn", "terms"], scope: "chapter" },
  },
  {
    name: "the Reading layout on: the marks it turned off stay off",
    old: { root: leaf("p1", "lit", { hide: ["vn", "fn", "terms", "highlights"], readingHid: ["vn", "fn"] }), active: "p1", reading: true },
    expect: { panes: [["lit"]], hide: ["vn", "fn", "terms", "highlights"] },
  },
  {
    name: "the Reading layout with only readingHid",
    old: { root: leaf("p1", "lit", { readingHid: ["fn", "highlights"] }), active: "p1", reading: true },
    expect: { panes: [["lit"]], hide: ["fn", "highlights"] },
  },
  {
    name: "an old Reading layout with no marks listed had all four off",
    old: { root: leaf("p1", "lit"), active: "p1", reading: true },
    expect: { panes: [["lit"]], hide: ["vn", "fn", "terms", "highlights"] },
  },
  {
    name: "readingHid without reading turns nothing off",
    old: { root: leaf("p1", "lit", { readingHid: ["fn"] }), active: "p1" },
    expect: { panes: [["lit"]], hide: undefined },
  },
  {
    name: "sheet and collection panes are dropped, with their panes",
    old: { root: cols(leaf("p1", "lit"), leaf("p2", "sheet", { sheet: "s1" }), leaf("p3", "collection", { collection: "c1" })), active: "p1" },
    expect: { panes: [["lit"]], widths: {} },
  },
  {
    name: "a layout of nothing but sheets is a new reader's",
    old: { root: leaf("p1", "sheet", { sheet: "s1" }), active: "p1" },
    expect: { fresh: true },
  },
  {
    name: "unknown kinds are dropped",
    old: { root: cols(leaf("p1", "lit"), leaf("p2", "timeline")), active: "p1" },
    expect: { panes: [["lit"]] },
  },
  {
    name: "a layout with no active pane, and a place that isn't one",
    old: { root: cols(leaf("p1", "mine"), leaf("p2", "lit", { at: "romans 8" })), active: "gone", place: "narnia 3" },
    expect: { panes: [["mine"], ["lit"]], lead: 1, working: 1, at: "romans 8" },
  },
];

for (const row of OLD) {
  test(`migration: ${row.name}`, () => {
    for (const text of [saved(row.old), JSON.stringify(row.old)]) {
      const s = readState(text);
      const e = row.expect;
      if (e.fresh) {
        assert.deepEqual(s, freshState());
        continue;
      }
      assert.deepEqual(shape(s), e.panes);
      const p = s.scripture;
      assert.equal(p.count, e.panes.length);
      assert.ok(p.count <= MAX_PANES);
      if ("at" in e) assert.equal(p.at, e.at);
      if ("working" in e) assert.equal(p.working, e.working);
      if (e.lead !== undefined) assert.equal(p.lit, p.panes[e.lead].tabs[0].id, "the active LIT is the one followed");
      if (e.widths) assert.deepEqual(p.widths, Object.fromEntries(Object.entries(e.widths).map(([k, v]) => [k, v.map((x) => x)])));
      if (e.pin) assert.deepEqual(p.panes[e.pin.pane].tabs[0].pin, { at: e.pin.at });
      if ("hide" in e) assert.deepEqual(p.panes[0].tabs[0].hide, e.hide);
      if (e.scope) assert.equal(p.panes[1].tabs[0].scope, e.scope);
      if (e.litAt) assert.deepEqual(p.panes.map((pane) => pane.tabs[0].at), e.litAt);
      assert.deepEqual(roundTrip(s), s, "the migrated state saves and reads back unchanged");
      assert.deepEqual(s.open, SCRIPTURE);
      assert.deepEqual(s.notebook, freshState().notebook);
    }
  });
}

test("migration: the active LIT tab is the one followed", () => {
  const s = readState(JSON.stringify({ root: cols(leaf("p1", "lit", { at: "luke 3:8" }), leaf("p2", "lit", { at: "acts 2" })), active: "p2", place: "acts 2" }));
  assert.equal(s.scripture.lit, s.scripture.panes[1].tabs[0].id);
  assert.equal(s.scripture.working, 1);
});

test("migration: \"My default\" is dropped, and the last layout is read", () => {
  const last = { root: cols(leaf("p1", "lit"), leaf("p2", "greek")), active: "p1" };
  const mine = { root: cols(leaf("p1", "lit"), leaf("p2", "mine"), leaf("p3", "verse")), active: "p1" };
  const s = readState(JSON.stringify({ v: 1, start: "default", last, mine }));
  assert.deepEqual(shape(s), [["lit"], ["greek"]]);
  assert.deepEqual(readState(JSON.stringify({ v: 1, start: "default", last: null, mine })), freshState(), "a default alone is not read");
});

test("migration: junk inside a layout never throws", () => {
  const cases = [
    { root: null }, { root: {} }, { root: { split: "columns" } }, { root: { split: "columns", children: [null, 4] } },
    { root: { pane: null } }, { root: { pane: { id: 4, kind: 7 } } }, { root: cols(leaf("p1", "lit", { at: 5, hide: "fn", pin: "x" })) },
    { v: 1, last: { root: [] } }, { v: 1, last: 7 },
  ];
  for (const c of cases) {
    const s = readState(JSON.stringify(c));
    assert.deepEqual(checkState(s), s);
  }
  assert.deepEqual(migrateLayout({ root: null }), null);
  assert.deepEqual(migrateLayout(null), null);
  let deep = leaf("p1", "lit");
  for (let i = 0; i < 20; i++) deep = cols(deep, leaf(`p${i + 2}`, "mine"));
  assert.doesNotThrow(() => readState(JSON.stringify({ root: deep })));
});

test("migration needs no other state: a v1 key with new places in it is read as the new state", () => {
  const s = setCount(freshState(), SCRIPTURE, 3);
  assert.deepEqual(readState(writeState(s)), s);
});

// ---- invariants over generated sequences ---------------------------------------------------

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function checkInvariants(s, label) {
  assert.equal(s.v, 2, label);
  assert.ok(PLACES.includes(s.open.kind), label);
  assert.ok(s.sheets.length <= MAX_KEPT && s.collections.length <= MAX_KEPT, label);
  assert.equal(new Set(s.sheets.map((e) => e.id)).size, s.sheets.length, label);
  const open = getPlace(s, s.open);
  assert.ok(open, `${label}: the open place exists`);
  const places = [["scripture", SCRIPTURE], ["notebook", NOTEBOOK], ["trash", TRASH], ...s.sheets.map((e) => ["sheet", sheet(e.id)]), ...s.collections.map((e) => ["collection", collection(e.id)])];
  for (const [kind, ref] of places) {
    const p = getPlace(s, ref);
    const where = `${label}: ${kind}`;
    if (kind === "trash") {
      assert.deepEqual(p.panes, [], where);
      assert.equal(p.working, null, where);
      continue;
    }
    assert.ok(countsFor(kind).includes(p.count), `${where}: count ${p.count}`);
    assert.equal(p.panes.length, kind === "scripture" ? p.count : 1, where);
    assert.ok(Number.isInteger(p.working) && p.working >= 0 && p.working < p.panes.length, `${where}: exactly one working pane`);
    const ids = tabsOf(p).map((t) => t.tab.id);
    assert.equal(new Set(ids).size, ids.length, `${where}: no tab in two panes`);
    for (const { tab } of tabsOf(p)) {
      assert.ok(kindAllowed(kind, tab.kind) || tab.kind === "new", `${where}: ${tab.kind} allowed`);
      if (kind === "sheet") assert.notEqual(tab.sheet, ref.id, where);
    }
    for (const pane of p.panes) {
      assert.ok(pane.tabs.length > 0, `${where}: no pane is empty`);
      assert.ok(pane.tabs.some((t) => t.id === pane.open), `${where}: open tab is in its pane`);
    }
    assert.ok(p.lit === null || findTab(p, p.lit)?.tab.kind === "lit", `${where}: the one last moved in is a LIT tab`);
    if (followingOff(p)) {
      assert.ok(tabsOf(p).every((t) => !isFollowing(t.tab)), `${where}: following off, no tab follows`);
    } else {
      assert.ok(tabsOf(p).every((t) => !t.tab.pin?.held), `${where}: following on, none is held`);
      if ("lead" in p) assert.equal(leadLit(p)?.id, p.lead, `${where}: the one made the lead is a LIT tab, and the one followed`);
    }
    for (const [n, w] of Object.entries(p.widths)) {
      assert.equal(w.length, Number(n), where);
      assert.ok(Math.abs(w.reduce((a, b) => a + b, 0) - 1) < 1e-6, `${where}: widths sum to 1`);
      assert.ok(w.every((x) => x > 0), where);
    }
    for (const room of [neededWidth(p.count), 1000, 1531, 3000]) {
      const cols = columnWidths(s, ref, room);
      assert.ok(cols.every((x) => Number.isInteger(x) && x >= MIN_WIDTH), `${where}: none under its minimum at ${room}`);
      assert.equal(cols.reduce((a, b) => a + b, 0) + HANDLE * (cols.length - 1), room, `${where}: widths fill ${room}`);
    }
    assert.ok(p.seq > Math.max(0, ...ids.map((i) => Number(i.slice(1)))), `${where}: seq is ahead of every id`);
  }
  assert.deepEqual(readState(writeState(s)), s, `${label}: survives a save and a read`);
}

test("invariants hold over generated sequences of operations", () => {
  const sheetIds = ["s1", "s2", "s3"];
  const collIds = ["c1", "c2"];
  const passages = ["john 3:16", "luke 3", "romans 8:28", "mark 1:1", "acts 2"];
  for (let seed = 1; seed <= 150; seed++) {
    const r = rng(seed);
    const pick = (a) => a[Math.floor(r() * a.length)];
    let s = deepFreeze(seed % 5 === 0 ? freshState({ passage: "john 3:16" }) : freshState());
    const log = [];
    for (let step = 0; step < 70; step++) {
      const refs = [SCRIPTURE, NOTEBOOK, TRASH, ...sheetIds.map(sheet), ...collIds.map(collection)];
      const ref = r() < 0.7 ? s.open : pick(refs);
      const p = getPlace(s, ref);
      const tab = p && tabsOf(p).length ? pick(tabsOf(p)).tab.id : "t1";
      const room = pick([500, 700, 900, 1200, 1600]);
      const ops = [
        () => openThing(s, ref, { kind: pick(KINDS), at: r() < 0.5 ? pick(passages) : undefined, sheet: pick(sheetIds), collection: pick(collIds) }, { pane: r() < 0.3 ? Math.floor(r() * 3) : null, fresh: r() < 0.2 }),
        () => moveTab(s, ref, tab, Math.floor(r() * 4), r() < 0.5 ? Math.floor(r() * 5) : undefined),
        () => moveTabTo(s, ref, tab, pick(["left", "middle", "right", "top"])),
        () => moveToNewPane(s, ref, tab, r() < 0.5 ? { available: room } : {}),
        () => reorderTab(s, ref, tab, Math.floor(r() * 6), r() < 0.5 ? pick([[0], [1, 2], [0, 1, 2]]) : null),
        () => dropTab(s, ref, tab, { from: pick([[0], [1], [1, 2], [0, 1, 2]]), at: Math.floor(r() * 5), after: p && tabsOf(p).length ? pick(tabsOf(p)).tab.id : null }),
        () => closeTab(s, ref, tab),
        () => selectTab(s, ref, tab),
        () => setWorking(s, ref, Math.floor(r() * 4)),
        () => setCount(s, ref, 1 + Math.floor(r() * 4), r() < 0.5 ? { available: room } : {}),
        () => dragLine(s, ref, Math.floor(r() * 3), Math.round((r() - 0.5) * 800), room),
        () => resetLine(s, ref, Math.floor(r() * 3)),
        () => setFollowing(s, ref, tab, r() < 0.5),
        () => setLitAt(s, ref, tab, pick(passages)),
        () => setPlacePassage(s, ref, pick(passages)),
        () => setLead(s, ref, tab, r() < 0.7),
        () => setPinnedAt(s, ref, tab, pick(passages)),
        () => setTabMark(s, ref, tab, pick(["vn", "fn", "terms", "highlights", "x"]), r() < 0.5),
        () => goTo(s, ref, pick(passages)),
        () => openPlace(s, pick(refs), { memberOf: r() < 0.5 ? [...collIds] : [], from: r() < 0.5 ? collection(pick(collIds)) : null }),
        () => searchFromHeader(s),
        () => openInScripture(s, { kind: pick(["lit", "greek", "footnotes", "search"]), at: pick(passages) }),
        () => arrive(s, parseAddress("/study", `?place=${pick(["john-3:16", "luke-3", "romans-8:28"])}${r() < 0.4 ? "&greek=3.4" : ""}`), {}),
        () => forgetPlace(s, pick(refs)),
        () => setGreekWord(s, ref, tab, { verse: 1 + Math.floor(r() * 5), t: 1 + Math.floor(r() * 9) }),
        () => openThing(s, ref, { kind: pick(KINDS), at: r() < 0.5 ? pick(passages) : undefined }, { after: tab, forward: r() < 0.5, fresh: r() < 0.2 }),
        () => goToBeside(s, ref, pick(passages), tab, { shown: 1 + Math.floor(r() * 3), fits: 1 + Math.floor(r() * 3) }),
        () => showBeside(s, ref, tab, p && tabsOf(p).length ? pick(tabsOf(p)).tab.id : "t1", { shown: 1 + Math.floor(r() * 3), fits: 1 + Math.floor(r() * 3) }),
        () => setTabQuery(s, ref, tab, r() < 0.8 ? { q: pick(["love", " grace ", "", "x".repeat(QUERY_MAX + 1)]), tab: pick(["keyword", "greek", "bogus", undefined]) } : null),
        () => openNewTab(s, ref, Math.floor(r() * 4)),
      ];
      const i = Math.floor(r() * ops.length);
      log.push(i);
      s = deepFreeze(ops[i]());
      checkInvariants(s, `seed ${seed} step ${step} op ${i} (${log.join(",")})`);
    }
  }
});

test("no function changes what it is given", () => {
  const s = deepFreeze(openPlace(setCount(freshState(), SCRIPTURE, 3), sheet("s1"), { memberOf: ["c1"] }));
  const copy = JSON.stringify(s);
  const t = s.sheets[0].panes[0].tabs[0].id;
  // A frozen state throws on any write; these must all complete.
  openThing(s, sheet("s1"), { kind: "search" });
  moveTab(s, sheet("s1"), t, 0, 0);
  closeTab(s, sheet("s1"), t);
  setCount(s, SCRIPTURE, 1);
  dragLine(s, SCRIPTURE, 0, 100, 1200);
  resetLine(s, SCRIPTURE, 0);
  setFollowing(s, SCRIPTURE, s.scripture.panes[1].tabs[0].id, false);
  openPlace(s, collection("c1"));
  searchFromHeader(s);
  arrive(s, parseAddress("/study", "?place=john-3:16&greek=16.7"));
  const lit = s.scripture.panes[0].tabs[0].id;
  openThing(s, SCRIPTURE, { kind: "search" }, { after: lit, forward: false });
  const one = deepFreeze(setCount(s, SCRIPTURE, 1));
  goToBeside(one, SCRIPTURE, "luke 3", one.scripture.panes[0].tabs[1].id, { shown: 1, fits: 3 });
  showBeside(one, SCRIPTURE, one.scripture.panes[0].tabs[2].id, lit, { shown: 1, fits: 3 });
  const asked = deepFreeze(searchFromHeader(s));
  setTabQuery(asked, asked.open, tabsOf(getPlace(asked, asked.open)).find((t) => t.tab.kind === "search").tab.id, { q: "love" });
  writeState(s);
  checkState(s);
  assert.equal(JSON.stringify(s), copy);
});

// ---- the lists (Phase 11d) ----------------------------------------------------------

test("the lists of sheets, of collections, and of labels are places of one pane that keep nothing (11d, E338)", () => {
  assert.deepEqual(LISTS, { "sheet-list": "sheet", "collection-list": "collection" });
  assert.equal(listOf("sheet"), "sheet-list");
  assert.equal(listOf("collection"), "collection-list");
  assert.equal(listOf("notebook"), null);
  assert.equal(listOf("label"), null, "a label is no place: opening one shows the Notebook");
  for (const list of [SHEET_LIST, COLLECTION_LIST, LABEL_LIST]) {
    assert.ok(PLACES.includes(list.kind));
    assert.deepEqual(offers(list.kind), [], "no tabs to offer");
    assert.deepEqual(countsFor(list.kind), [], "no Panes control");
    let s = freshState({ passage: "john 3" });
    s = openPlace(s, list);
    assert.deepEqual(s.open, list);
    const p = getPlace(s, list);
    assert.deepEqual(p.panes, [], "one pane of its own, as the Trash");
    assert.equal(p.working, null);
    assert.equal(getPlace(s, list), getPlace(freshState(), list), "the same each time: a list keeps nothing");
    assert.equal(openThing(s, list, { kind: "search" }), s, "nothing opens in it");
    assert.equal(setCount(s, list, 2), s);
    assert.deepEqual(arrive(s, { place: list, at: "romans 8", greek: { verse: 1, t: 1 } }).open, list, "a passage moves nothing there");
    const kept = JSON.parse(writeState(s));
    assert.deepEqual(kept.open, list, "a reload comes back to the list");
    assert.equal(list.kind in kept, false, "and nothing of it is written");
    assert.deepEqual(readState(JSON.stringify(kept)).open, list);
  }
});

test("a sheet opened from its list is a place of its own, and Back is the list again (11d)", () => {
  let s = openPlace(freshState(), SHEET_LIST);
  s = openPlace(s, sheet("s1"), { memberOf: [] });
  assert.deepEqual(s.open, sheet("s1"));
  assert.equal(s.sheets.length, 1);
  s = openPlace(s, SHEET_LIST);
  assert.deepEqual(s.open, SHEET_LIST);
  assert.equal(s.sheets.length, 1, "the sheet's place is kept as it was left");
});

// ---- a sheet someone shared (Phase 11d, SH-42) -----------------------------------------

test("a shared sheet is a place of one pane that keeps nothing, and a state read again never opens on it (11d)", () => {
  const SHARED = { kind: "shared" };
  assert.ok(PLACES.includes("shared"));
  assert.deepEqual(offers("shared"), [], "no tabs to offer");
  assert.deepEqual(countsFor("shared"), [], "no Panes control");
  assert.equal(kindAllowed("shared", "search"), false);
  assert.equal(listOf("shared"), null, "it lists nothing");
  let s = freshState({ passage: "john 3" });
  s = openPlace(s, SHARED);
  assert.deepEqual(s.open, SHARED);
  const p = getPlace(s, SHARED);
  assert.deepEqual(p.panes, [], "one pane of its own, as the Trash");
  assert.equal(getPlace(s, SHARED), getPlace(freshState(), SHARED), "the same each time: it keeps nothing");
  assert.equal(openThing(s, SHARED, { kind: "lit", at: "romans 8" }), s, "nothing opens in it");
  assert.deepEqual(arrive(s, { place: SHARED, at: "romans 8", greek: { verse: 1, t: 1 } }).open, SHARED, "a passage moves nothing there");
  const kept = JSON.parse(writeState(s));
  assert.equal("shared" in kept, false, "nothing of it is written");
  assert.deepEqual(readState(JSON.stringify(kept)).open, SCRIPTURE, "its sheet is in one tab's history entry, so a state read elsewhere opens on Scripture");
  // The header's magnifier and "/" go to Scripture, as from the Trash.
  const searched = searchFromHeader(s);
  assert.deepEqual(searched.open, SCRIPTURE);
  assert.ok(tabsOf(getPlace(searched, SCRIPTURE)).some((t) => t.tab.kind === "search"));
  // Leaving it and coming back (Back) needs nothing kept.
  s = openPlace(s, NOTEBOOK);
  s = openPlace(s, SHARED);
  assert.deepEqual(s.open, SHARED);
});

test("a shared sheet's address is /study/?shared, read back as its place, with other parameters beside it (11d)", () => {
  assert.equal(placeAddress({ kind: "shared" }), "/study/?shared");
  assert.deepEqual(parseAddress("/study/", "?shared").place, { kind: "shared" });
  assert.deepEqual(parseAddress("/study/", "?shared&utm_source=mail").place, { kind: "shared" });
  assert.equal(parseAddress("/study/", "?shared").start, null, "it starts nothing");
  // A sheet's own address names that sheet, whatever else is there.
  assert.deepEqual(parseAddress("/study/", "?sheet=s-1&shared").place, sheet("s-1"));
});
