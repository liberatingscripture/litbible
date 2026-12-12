import { test } from "node:test";
import assert from "node:assert/strict";
import { MARKERS } from "../src/lib/desk-records.mjs";
import { TAB_EDGE, TAB_GAP, TAB_WIDTH } from "../src/lib/desk-margin.mjs";
import {
  CIRCLE,
  CIRCLE_GAP,
  CIRCLE_ROOM,
  EDGE,
  FULL_ROOM,
  MARKER_NAMES,
  MARK_GAP,
  NOTE_GAP,
  NOTE_LEAST,
  NOTE_LINES,
  NOTE_WIDTH,
  BOOKMARK_LANE,
  BOOKMARK_MARK,
  PANE_EDGE,
  PANE_ICONS,
  PANE_LANE_GAP,
  PANE_NOTE_GAP,
  PANE_POP_GAP,
  PANE_POP_LEAST,
  STACK_GAP,
  circlesPerRow,
  paneIcons,
  panePopover,
  freeBeside,
  headingMarker,
  layoutCircles,
  layoutFull,
  marginMode,
  markerName,
  noteHeading,
  noteOpening,
  noteWidth,
  popoverPlace,
  shortQuote,
} from "../src/lib/desk-notes.mjs";
import { readTokens } from "./helpers/featherboa-css.mjs";

const LINE = 32.25; // the Scripture size's line, about 21px at 1.52
const NOTE_LINE = 22.4; // the Margin size, 16px at 1.4
// A note's heading and its padding (desk.css): 8px above and below, and the
// heading's line, the Small label at 1.4.
const PAD = 8;
const HEAD = PAD + 17.5;
const FIRST = 17.5 + 2 * PAD;

test("a note's place comes from the record's columns: 24px off the text, 296 wide", () => {
  const { day } = readTokens();
  const px = (name) => parseFloat(day.get(name));
  assert.equal(NOTE_GAP, px("--space-5"), "the gap is --space-5");
  assert.equal(NOTE_WIDTH, px("--col-margin") - px("--space-5"), "the width is the margin's column less the gap");
  assert.equal(NOTE_WIDTH, 296);
  assert.equal(MARK_GAP, NOTE_GAP, "a bookmark's mark keeps the same gap on the text's left");
  assert.equal(CIRCLE, parseFloat(day.get("--target")), "a circle is the kit's target");
  assert.equal(CIRCLE_GAP, px("--space-1"));
  assert.equal(STACK_GAP, px("--space-1"));
});

test("the room beside the text runs to the window's edge, or to the minimized tab", () => {
  assert.equal(freeBeside({ right: 992.5, viewport: 1425 }), 432.5);
  // The tab sits TAB_EDGE from the edge; a note keeps TAB_GAP from it, where
  // it would keep EDGE from the edge.
  assert.equal(freeBeside({ right: 992.5, viewport: 1425, tab: true }), 432.5 - (TAB_EDGE + TAB_WIDTH + TAB_GAP - EDGE));
  assert.equal(freeBeside({ right: 1500, viewport: 1425 }), 0, "never less than none");
});

test("the margin shows notes in full from about 230px, circles below that, then nothing", () => {
  assert.equal(marginMode(FULL_ROOM), "full");
  assert.equal(marginMode(FULL_ROOM - 1), "circles");
  assert.equal(marginMode(CIRCLE_ROOM), "circles");
  assert.equal(marginMode(CIRCLE_ROOM - 1), "none");
  // A touch screen's larger circle needs more room.
  assert.equal(marginMode(NOTE_GAP + 44 + EDGE, { circle: 44 }), "circles");
  assert.equal(marginMode(NOTE_GAP + 44 + EDGE - 1, { circle: 44 }), "none");
});

test("a note is 296 wide where the window holds that, and narrows to the room, never under the least", () => {
  assert.equal(noteWidth(432.5), NOTE_WIDTH, "1440, the Notebook closed");
  assert.equal(noteWidth(392.5), NOTE_WIDTH, "1440, minimized");
  assert.equal(noteWidth(296.5), 256.5, "1100, minimized: the room less the gap and the tab's clearance");
  assert.equal(noteWidth(FULL_ROOM), NOTE_LEAST, "the narrowest a note in full gets");
  assert.ok(NOTE_LEAST > 0 && NOTE_LEAST < NOTE_WIDTH);
});

test("a note in full keeps EDGE from the window and TAB_GAP from the minimized tab, wherever the text ends", () => {
  const viewport = 1425;
  const tabLeft = viewport - TAB_EDGE - TAB_WIDTH;
  for (let right = 600; right <= 1400; right += 7.5) {
    for (const tab of [false, true]) {
      const free = freeBeside({ right, viewport, tab });
      if (marginMode(free) !== "full") continue;
      const end = right + NOTE_GAP + noteWidth(free);
      assert.ok(end <= (tab ? tabLeft - TAB_GAP : viewport - EDGE) + 1e-9, `text ending at ${right}${tab ? ", the tab shown" : ""}`);
    }
  }
});

test("a note without a heading sits level with its word's line", () => {
  const [n] = layoutFull([{ id: "a", top: 100, lineHeight: LINE, noteLine: NOTE_LINE, height: NOTE_LINE }]);
  assert.equal(n.y, 100 + (LINE - NOTE_LINE) / 2);
  assert.equal(n.cut, false);
});

test("a note's heading sits level with its word's line, padding and all", () => {
  const [n] = layoutFull([{ id: "a", top: 100, lineHeight: LINE, noteLine: NOTE_LINE, first: FIRST, head: HEAD, tail: PAD, height: HEAD + NOTE_LINE + PAD }]);
  assert.equal(n.y, 100 + (LINE - FIRST) / 2);
  assert.equal(n.cut, false);
});

test("a note of its heading and three lines is left whole when nothing is below it", () => {
  const notes = layoutFull([
    { id: "a", top: 0, lineHeight: LINE, noteLine: NOTE_LINE, first: FIRST, head: HEAD, tail: PAD, height: HEAD + NOTE_LINES * NOTE_LINE + PAD },
    { id: "b", top: 400, lineHeight: LINE, noteLine: NOTE_LINE, first: FIRST, head: HEAD, tail: PAD, height: 40 },
  ]);
  assert.equal(notes[0].cut, false, "its padding below the words counts as its own");
});

test("a longer note is cut at its heading and three lines even with room below it", () => {
  const long = HEAD + 6 * NOTE_LINE + PAD;
  const notes = layoutFull([
    { id: "a", top: 0, lineHeight: LINE, noteLine: NOTE_LINE, first: FIRST, head: HEAD, tail: PAD, height: long },
    { id: "b", top: 400, lineHeight: LINE, noteLine: NOTE_LINE, first: FIRST, head: HEAD, tail: PAD, height: long },
  ]);
  assert.equal(notes[0].cut, true, "six lines, 400px to the next: still three");
  assert.equal(notes[0].maxHeight, HEAD + NOTE_LINES * NOTE_LINE + PAD);
  assert.equal(notes[1].cut, true, "the last note too");
});

test("a note that would run into the one below is cut where that one begins", () => {
  const notes = layoutFull([
    { id: "a", top: 0, lineHeight: LINE, noteLine: NOTE_LINE, height: 90 },
    { id: "b", top: LINE, lineHeight: LINE, noteLine: NOTE_LINE, height: 40 },
  ]);
  assert.equal(notes[0].cut, true);
  assert.equal(notes[0].maxHeight, notes[1].y - notes[0].y - STACK_GAP);
  assert.equal(notes[1].cut, false, "the last note isn't cut when it fits three lines");
});

test("two notes on one line stack: the second starts below the first's heading and first line", () => {
  const notes = layoutFull([
    { id: "a", top: 50, lineHeight: LINE, noteLine: NOTE_LINE, first: FIRST, head: HEAD, tail: PAD, height: 120 },
    { id: "b", top: 50, lineHeight: LINE, noteLine: NOTE_LINE, first: FIRST, head: HEAD, tail: PAD, height: 60 },
  ]);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  assert.ok(near(notes[1].y, notes[0].y + HEAD + NOTE_LINE + STACK_GAP), `${notes[1].y}`);
  assert.equal(notes[0].cut, true, "and the first is cut at its heading and one line");
  assert.ok(near(notes[0].maxHeight, HEAD + NOTE_LINE), `${notes[0].maxHeight}`);
});

test("circles on neighboring lines keep their own lines", () => {
  const c = layoutCircles(
    [
      { id: "a", top: 0, lineHeight: LINE },
      { id: "b", top: 2 * LINE, lineHeight: LINE },
    ],
    { perRow: 5 },
  );
  assert.equal(c[0].slot, 0);
  assert.equal(c[1].slot, 0);
  assert.notEqual(c[0].y, c[1].y);
});

test("circles that would overlap sit side by side, the first nearest the text", () => {
  const c = layoutCircles(
    [
      { id: "a", top: 0, lineHeight: LINE },
      { id: "b", top: 0, lineHeight: LINE },
    ],
    { perRow: 5 },
  );
  assert.equal(c[0].y, c[1].y);
  assert.deepEqual(c.map((x) => [x.id, x.slot]), [["a", 0], ["b", 1]]);
});

test("past a full row, circles stack below", () => {
  const c = layoutCircles(
    [
      { id: "a", top: 0, lineHeight: LINE },
      { id: "b", top: 0, lineHeight: LINE },
    ],
    { perRow: 1 },
  );
  assert.equal(c[1].y, c[0].y + CIRCLE + CIRCLE_GAP);
});

test("how many circles fit beside the text", () => {
  assert.equal(circlesPerRow(CIRCLE_ROOM), 1);
  assert.equal(circlesPerRow(200), 4, "200 less the gap and the edge holds four 36px circles 4px apart");
  assert.equal(circlesPerRow(200, { size: 44 }), 3, "and three on a touch screen");
  assert.equal(circlesPerRow(10), 1, "never none");
});

test("a circle's note opens below when that keeps its words clear and fits", () => {
  const p = popoverPlace({ circleTop: 100, words: { top: 100, bottom: 125 }, height: 120, viewBottom: 800 });
  assert.equal(p.side, "below");
  assert.ok(p.top >= 125, "never over the words");
});

test("it opens below the words, not just the circle, when they run on", () => {
  const p = popoverPlace({ circleTop: 100, words: { top: 100, bottom: 190 }, height: 120, viewBottom: 800 });
  assert.equal(p.side, "below");
  assert.ok(p.top >= 190);
});

test("near the bottom of the window it opens above", () => {
  const p = popoverPlace({ circleTop: 700, words: { top: 700, bottom: 725 }, height: 120, viewBottom: 800 });
  assert.equal(p.side, "above");
  assert.ok(p.top + 120 <= 700);
});

test("short quotes stay whole; long ones keep ten words", () => {
  assert.equal(shortQuote("nothing is now a verdict"), "nothing is now a verdict");
  assert.equal(shortQuote("one two three four five six seven eight nine ten eleven"), "one two three four five six seven eight nine ten…");
});

test("a note opens, for screen readers, with the words it hangs on, as the reader's own", () => {
  assert.equal(
    noteOpening({ quote: { exact: "nothing is now a verdict" } }, "Romans 8:1"),
    "Your note on ‘nothing is now a verdict,’ Romans 8:1: ",
  );
  assert.equal(noteOpening({}, "Romans 8:1–2"), "Your note on Romans 8:1–2: ");
});

test("a note's opening puts the comma inside the closing quote, in place of a period (BA136)", () => {
  assert.equal(noteOpening({ quote: { exact: "in Christ Jesus." } }, "Romans 8:1"), "Your note on ‘in Christ Jesus,’ Romans 8:1: ");
  assert.equal(noteOpening({ quote: { exact: "against us?" } }, "Romans 8:31"), "Your note on ‘against us?’ Romans 8:31: ");
  assert.equal(
    noteOpening({ quote: { exact: "one two three four five six seven eight nine ten eleven" } }, "Romans 8:1"),
    "Your note on ‘one two three four five six seven eight nine ten…,’ Romans 8:1: ",
  );
});

test("a note left on a footnote (withdrawn by E79) opens as a note on whole verses", () => {
  const left = { kind: "note", footnote: "The Greek sarx means flesh here.", body: "mine", marker: "note" };
  assert.equal(noteOpening(left, "Romans 8:3"), "Your note on Romans 8:3: ");
});

test("a note is headed with its verse, or its verses with an en dash (RP-20)", () => {
  assert.equal(noteHeading({ verse: 5, endVerse: 5 }), "Your note · verse 5");
  assert.equal(noteHeading({ verse: 5 }), "Your note · verse 5");
  assert.equal(noteHeading({ verse: 5, endVerse: 7 }), "Your note · verses 5–7");
  assert.equal(noteHeading({ verse: 16, endVerse: 18 }).includes("·"), true, "a middle dot, not a hyphen or a bullet");
  // A stored range that runs backward, or a note on no verse, says only what it can.
  assert.equal(noteHeading({ verse: 9, endVerse: 4 }), "Your note · verse 9");
  assert.equal(noteHeading({}), "Your note");
  assert.equal(noteHeading(null), "Your note");
});

test("a heading leads with the marker's glyph for every marker but the plain note's", () => {
  assert.equal(headingMarker("note"), false, "“Your note” names the plain note already");
  for (const m of MARKERS.filter((x) => x !== "note")) assert.equal(headingMarker(m), true, m);
  // One this code doesn't know (a newer schema's, or a hostile one) reads as the plain note.
  assert.equal(headingMarker("constructor"), false);
  assert.equal(headingMarker(undefined), false);
});

test("every note marker has the name a reader sees, and the retired ribbon has none (4d)", () => {
  assert.deepEqual(Object.keys(MARKER_NAMES), [...MARKERS]);
  assert.equal(MARKER_NAMES.ribbon, undefined);
  assert.equal(MARKER_NAMES.bookmark, undefined);
  // A note this code can't rename (a newer schema's) still carrying one reads as the plain note.
  assert.equal(markerName("ribbon"), "Note");
  assert.equal(markerName("bookmark"), "Note");
  assert.equal(markerName("question"), "Question");
});

/* ── The left pane of the Read page's three panes (BVJ, 2026-11-29) ─────── */

test("the left pane: a note's circle nearest the text, then the bookmarks' lanes going out", () => {
  // A text starting 86px in: the narrowest pane, KEEP_LEFT's 70 and the
  // column's 16 of padding.
  const at = paneIcons({ textLeft: 86 });
  assert.equal(at.circleLeft, 86 - PANE_NOTE_GAP - CIRCLE, "the circle ends PANE_NOTE_GAP before the text");
  // The first lane ends PANE_LANE_GAP before the circles.
  assert.equal(at.laneLeft(0), at.circleLeft - PANE_LANE_GAP - BOOKMARK_MARK);
  assert.equal(at.laneLeft(0), 86 - PANE_ICONS);
  assert.equal(at.laneLeft(0), PANE_EDGE, "it keeps PANE_EDGE from the window's edge");
  // A highlight's flag, wider than a bookmark's mark, reaches a little further.
  assert.equal(at.laneLeft(0, 18), PANE_EDGE - 4);
  // A second mark on the line takes the next lane out, where the window has
  // it, and stays at the window's edge where it hasn't.
  assert.equal(paneIcons({ textLeft: 300 }).laneLeft(1), 300 - PANE_ICONS - BOOKMARK_LANE);
  assert.equal(at.laneLeft(1), 2);
  // A touch-sized circle (44) moves the lanes out by the difference.
  assert.equal(paneIcons({ textLeft: 300, size: 44 }).laneLeft(0), 300 - PANE_ICONS - 8);
});

test("a note opened from the left pane lies over that pane, else over the Notebook's", () => {
  const view = { viewport: 1425, viewBottom: 900, height: 200, textRight: 992.5 };
  // At 1440 the text starts at 332.5 and the circles at 278.5, so the note,
  // 8px from them and 16 from the window's edge, is 254.5 wide, short of its
  // full 296 but over PANE_POP_LEAST.
  const wide = panePopover({ ...view, circleLeft: 278.5, circleTop: 300 });
  assert.equal(wide.side, "left");
  assert.equal(wide.left + wide.width, 278.5 - PANE_POP_GAP, "it ends PANE_POP_GAP before the circles");
  assert.equal(wide.left, EDGE);
  assert.equal(wide.width, 278.5 - PANE_POP_GAP - EDGE);
  assert.equal(wide.top, 300, "level with its circle");
  // A wider window gives the full width, ending at the same gap.
  const wider = panePopover({ ...view, viewport: 1905, circleLeft: 500, circleTop: 300 });
  assert.deepEqual(wider, { side: "left", left: 500 - PANE_POP_GAP - NOTE_WIDTH, width: NOTE_WIDTH, top: 300 });
  // Under PANE_POP_LEAST it goes over the Notebook's pane, NOTE_GAP right of
  // the text, where a footnote opens there (test/margin-footnote.test.js
  // holds the two spots together).
  const narrow = panePopover({ ...view, viewport: 1265, textRight: 860, circleLeft: 230, circleTop: 300 });
  assert.equal(230 - PANE_POP_GAP - EDGE < PANE_POP_LEAST, true);
  assert.deepEqual(narrow, { side: "right", left: 860 + NOTE_GAP, width: NOTE_WIDTH, top: 300 });
  // An 1100px window's page: the Notebook's 280 and the 40 before it hold the
  // whole width, the window's edge kept.
  assert.deepEqual(panePopover({ ...view, viewport: 1085, textRight: 749, circleLeft: 35, circleTop: 300 }), {
    side: "right",
    left: 749 + NOTE_GAP,
    width: 1085 - EDGE - (749 + NOTE_GAP),
    top: 300,
  });
  // Kept inside the window: a circle near the foot lifts the note.
  assert.equal(panePopover({ ...view, circleLeft: 278.5, circleTop: 850 }).top, 900 - 8 - 200);
  assert.equal(panePopover({ ...view, circleLeft: 278.5, circleTop: -20 }).top, 8);
});
