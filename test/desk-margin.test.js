// test/desk-margin.test.js
//
// src/lib/desk-margin.mjs: where the Notebook panel goes. It fills the right
// margin beside the reading column and moves nothing when the margin is wide
// enough; otherwise the column moves left only as far as the panel needs.
// Since Featherboa's Phase 5 a chapter opens at Featherboa's column, 692px
// at the default font and size (660 of text, 32 of padding), placed as the
// three columns (openingColumn). Some widths below are the desk's older
// columns, 582px at its 52 measure and 540px at 48; the rule doesn't care.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  EDGE, FIRST_PAINT, GAP, MAX_MEASURE, MAX_WIDTH, MIN_MEASURE, MIN_WIDTH, TAB_EDGE, TAB_GAP, TAB_WIDTH,
  chapterUnits, dragFloatEdge, dragNotebookEdge, dragTextEdge, firstPaint, floatBounds, floatWidth, giveWay, nextCollapsed,
  openingWidth, placeFloating, placeInMargin,
  placeWithWidths, widestMeasure, widthsFromLayout,
  KEEP_LEFT, TEXT_HANDLE,
  CHAR, LINE_CHARS, MEASURE_RANGES, measureChars, measureRange, openingColumn,
} from "../src/lib/desk-margin.mjs";
import { PILL_OFFSET, PIN_MARGIN } from "../src/lib/desk-footnote-pills.mjs";
import { BOOKMARK_MARK, CIRCLE, PANE_EDGE, PANE_ICONS, PANE_NOTE_GAP } from "../src/lib/desk-notes.mjs";

/** A column `width` wide, centred in a page `viewport` wide, moved left by `shift`. */
function centred(viewport, width, shift = 0) {
  const left = (viewport - width) / 2 - shift;
  return { viewport, column: { left, right: left + width }, main: { left: 0 }, shift };
}

test("a wide margin: the panel fills it, beside the text, and nothing moves", () => {
  const m = centred(1425, 622); // a 1440px window
  const at = placeInMargin(m);
  assert.equal(at.shift, 0);
  assert.equal(at.over, false);
  assert.equal(at.left, m.column.right + GAP);
  assert.equal(at.left + at.width, 1425 - EDGE);
  assert.ok(at.width >= MIN_WIDTH && at.width <= MAX_WIDTH);
});

test("a very wide margin: the panel stops at its widest and keeps to the text's side", () => {
  const m = centred(1905, 622); // a 1920px window
  const at = placeInMargin(m);
  assert.equal(at.width, MAX_WIDTH);
  assert.equal(at.left, m.column.right + GAP);
  assert.equal(at.shift, 0);
});

test("exactly enough margin still moves nothing", () => {
  const viewport = 1600;
  const width = viewport - 2 * (MIN_WIDTH + GAP + EDGE);
  const at = placeInMargin(centred(viewport, width));
  assert.equal(at.width, MIN_WIDTH);
  assert.equal(at.shift, 0);
});

test("a narrow margin: the column moves left only as far as the panel needs", () => {
  const m = centred(1265, 787); // a 1280px window at Extra large
  const room = 1265 - EDGE - (m.column.right + GAP);
  const at = placeInMargin(m);
  assert.equal(at.width, MIN_WIDTH);
  assert.equal(at.shift, Math.round(MIN_WIDTH - room));
  assert.equal(at.over, false);
  assert.equal(at.left, 1265 - EDGE - MIN_WIDTH);
});

test("the answer holds once applied: measuring the moved column gives the same move", () => {
  const first = placeInMargin(centred(1265, 787));
  const again = placeInMargin(centred(1265, 787, first.shift));
  assert.deepEqual(again, first);
});

test("a window too narrow to move far enough: the panel lies over the line ends", () => {
  const m = centred(885, 787); // a 900px window at Extra large
  const at = placeInMargin(m);
  assert.equal(at.over, true);
  assert.equal(at.shift, Math.round(m.column.left), "the column moves as far as its own margin allows");
  assert.equal(at.width, MIN_WIDTH);
});

/* ── Height: fixed, never fitted to the scroll ──────────────────────── */

// BVJ, 2026-11-29: "it should always be what its current maximum height
// would be, and if scrolling above or below where it can show that much, the
// rest should be hidden above or below the screen ... it shouldn't be height
// adjustable anymore." The stylesheet sets the height (a CSS rule, which
// happy-dom can't lay out), and no script fits it as the page scrolls.
test("the Notebook's height is the stylesheet's alone: the pane the window less the place line", () => {
  const css = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");
  const rule = (sel) => {
    const at = css.indexOf(`${sel} {`);
    assert.ok(at >= 0, `desk.css has ${sel}`);
    return css.slice(at, css.indexOf("}", at));
  };
  const pane = rule("html[data-desk-panes] .desk-panel");
  assert.match(pane, /top: var\(--stuck-line, 0px\);/, "pinned where the line sits while the header is away, never moving with it (BVJ, 2026-12-07)");
  assert.match(pane, /height: calc\(100dvh - var\(--stuck-line, 0px\)\);/);
  assert.match(pane, /margin-top: calc\(-1 \* var\(--stuck-header, 0px\)\);/, "stuck from the page's top, under the header");
  assert.match(pane, /border: 0;/, "no box of its own beside the text");
  assert.doesNotMatch(pane, /transition|translate/, "it never moves as the header comes and goes");
  const card = rule(".desk-panel");
  assert.match(card, /height: calc\(100dvh - var\(--stuck-header, 0px\) - var\(--stuck-line, 0px\) - 2 \* 16px\);/, "floating: the bars and two gaps less");
  const script = readFileSync(new URL("../src/scripts/desk/margin.js", import.meta.url), "utf8");
  assert.doesNotMatch(script, /panel\.style\.height|addEventListener\("scroll"/, "nothing fits it as the page scrolls");
});

/* ── A narrow window: the floating notebook ─────────────────────────── */

test("floating: the column moves only as far as the collapsed tab needs", () => {
  const m = centred(885, 787); // a 900px window at Extra large: 49px a side
  const at = placeFloating(m);
  const need = m.column.right + TAB_GAP - (885 - TAB_EDGE - TAB_WIDTH);
  assert.equal(at.shift, Math.round(need));
  assert.equal(at.tabOver, false);
  assert.ok(m.column.right - at.shift + TAB_GAP <= at.tab.left, "the tab clears the moved text");
  assert.equal(at.tab.left + at.tab.width, 885 - TAB_EDGE);
});

test("floating: where the margin already holds the tab, nothing moves", () => {
  const at = placeFloating(centred(885, 622)); // default size: 131px a side
  assert.equal(at.shift, 0);
  assert.equal(at.tabOver, false);
});

test("floating: the expanded panel takes its narrowest width at the window's edge", () => {
  const at = placeFloating(centred(885, 622));
  assert.equal(at.panel.width, MIN_WIDTH);
  assert.equal(at.panel.left + at.panel.width, 885 - EDGE);
});

test("floating: a width the reader dragged is kept, within the window", () => {
  const m = centred(885, 622);
  assert.equal(placeFloating({ ...m, width: 500 }).panel.width, 500);
  assert.equal(placeFloating({ ...m, width: 500 }).panel.left, 885 - EDGE - 500);
  assert.equal(placeFloating({ ...m, width: 100 }).panel.width, MIN_WIDTH, "never narrower than MIN_WIDTH");
  assert.equal(placeFloating({ ...m, width: 5000 }).panel.width, 885 - 2 * EDGE, "never wider than the window less an EDGE a side");
  assert.equal(placeFloating({ ...m, width: null }).panel.width, MIN_WIDTH);
});

test("floating: the width never moves the column or the tab", () => {
  const m = centred(885, 787);
  const a = placeFloating(m);
  const b = placeFloating({ ...m, width: 600 });
  assert.equal(b.shift, a.shift);
  assert.deepEqual(b.tab, a.tab);
});

test("floating: dragging the left edge left widens, right narrows, within bounds", () => {
  assert.equal(dragFloatEdge({ width: 300, dx: -100, viewport: 885 }), 400);
  assert.equal(dragFloatEdge({ width: 300, dx: 100, viewport: 885 }), MIN_WIDTH);
  assert.equal(dragFloatEdge({ width: 300, dx: -2000, viewport: 885 }), 885 - 2 * EDGE);
});

test("floating: a window too narrow for MIN_WIDTH leaves the panel one width", () => {
  const { min, max } = floatBounds(250);
  assert.equal(min, max);
  assert.equal(floatWidth(250, 600), 250 - 2 * EDGE);
});

test("floating: the answer holds once applied", () => {
  const first = placeFloating(centred(885, 787));
  assert.deepEqual(placeFloating(centred(885, 787, first.shift)), first);
});

test("floating: a column with no room to move leaves the tab over the text, and says so", () => {
  const m = centred(800, 790);
  const at = placeFloating(m);
  assert.equal(at.tabOver, true);
  assert.equal(at.shift, Math.round(m.column.left));
});

test("the notebook collapses when it starts floating, unless the reader is opening it", () => {
  // A page opening with it remembered open, or a window narrowed under it.
  assert.equal(nextCollapsed({ floating: true, wasFloating: false, collapsed: false, opening: false }), true);
  // The reader pressing Notebook in a narrow window.
  assert.equal(nextCollapsed({ floating: true, wasFloating: false, collapsed: false, opening: true }), false);
  // Already floating: as the reader left it.
  assert.equal(nextCollapsed({ floating: true, wasFloating: true, collapsed: false, opening: false }), false);
  assert.equal(nextCollapsed({ floating: true, wasFloating: true, collapsed: true, opening: false }), true);
  // Beside the text it is the Read page's right pane, never folded (BVJ,
  // 2026-11-29: no close or minimize), however it was left.
  assert.equal(nextCollapsed({ floating: false, wasFloating: true, collapsed: true, opening: false }), false);
  assert.equal(nextCollapsed({ floating: false, wasFloating: false, collapsed: true, opening: false }), false);
  // Folded, then the window narrows: still a tab.
  assert.equal(nextCollapsed({ floating: true, wasFloating: false, collapsed: true, opening: false }), true);
  // The reader pressing Notebook always opens it expanded.
  assert.equal(nextCollapsed({ floating: true, wasFloating: true, collapsed: true, opening: true }), false);
});

/* ── Widths the reader drags (Chapter View, the notebook open) ─────────── */

// Real numbers: a window of 1171 or 1280px, the column starting at the left
// edge of its containing box, 11.355px to a measure unit (one --ch at the
// column's size) and 32px of padding on the column's box.
const CH = 11.355;
const PAD = 32;
const TOL = 1e-6;

/** The column's box for a measure: measure x ch, plus its own padding. */
const columnBox = (measure) => measure * CH + PAD;

function withWidths(viewport, measure, width, parentLeft = 0) {
  return placeWithWidths({ viewport, parentLeft, ch: CH, pad: PAD, measure, width });
}

// placeWithWidths places from the values the page is given: the notebook's
// width in whole px and the measure to a tenth, so the column can sit up to
// half a px plus half a tenth of a character off the unrounded figure.
const ROUNDING = 0.5 + 0.05 * 11.355 + 1e-6;

function near(actual, expected, tolerance = TOL, message) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    message ?? `expected ${actual} to be within ${tolerance} of ${expected}`,
  );
}

// Featherboa ("Sizes, space, and the measure"; SZ-17, DI-24): the text
// drags only within 45 to 75 characters a line, in the reader's face. It was
// 36 to 72 --ch in every face until Phase 4.
test("the measure limits are 45 and 75 of the face's characters, to the tenth inside them", () => {
  assert.deepEqual(LINE_CHARS, { min: 45, max: 75 });
  assert.deepEqual(measureRange(), { min: 37.8, max: 62.8 });
  assert.deepEqual(measureRange("atkinson"), { min: 30.8, max: 51.3 });
  assert.equal(MIN_MEASURE, 37.8, "the default face's");
  assert.equal(MAX_MEASURE, 62.8);
  for (const face of ["", "atkinson"]) {
    const { min, max } = measureRange(face);
    assert.ok(measureChars(min, face) >= 45 && measureChars(min - 0.1, face) < 45, `${face || "default"}: narrowest`);
    assert.ok(measureChars(max, face) <= 75 && measureChars(max + 0.1, face) > 75, `${face || "default"}: widest`);
  }
  // A face it doesn't know is measured as the default.
  assert.deepEqual(measureRange("serif"), measureRange());
});

// Until Phase 5 a chapter opened at a measure of 48, about 33 of
// OpenDyslexic's characters, and its range was stretched down to reach it
// (queue Q101). The column a chapter opens at now holds 45 to 75 itself.
test("OpenDyslexic's range is 45 to 75 of its characters too: 66.3 to 110.4", () => {
  assert.deepEqual(measureRange("dyslexic"), { min: 66.3, max: 110.4 });
  assert.ok(measureChars(66.3, "dyslexic") >= 45 && measureChars(66.2, "dyslexic") < 45);
  assert.ok(measureChars(110.4, "dyslexic") <= 75 && measureChars(110.5, "dyslexic") > 75);
});

// The text's px per --ch and per --char at each size and root size, by face.
const sized = Object.keys(FIRST_PAINT.ch).flatMap((face) =>
  Object.keys(FIRST_PAINT.scale).flatMap((size) =>
    [16, 20].map((root) => ({
      face,
      size,
      root,
      ch: FIRST_PAINT.ch[face] * FIRST_PAINT.scale[size] * FIRST_PAINT.body * root,
      char: FIRST_PAINT.char[face] * FIRST_PAINT.scale[size] * FIRST_PAINT.body * root,
    })),
  ),
);

test("a chapter opens inside its face's range, in every face, size and root size, so no first drag jumps", () => {
  for (const { face, size, root, ch, char } of sized) {
    const { width } = openingColumn({ viewport: 1800, char });
    const measure = width / ch;
    const where = `${face || "default"} ${size || "medium"} ${root}px`;
    const chars = measureChars(measure, face);
    assert.ok(chars >= 45 - 1e-9 && chars <= 75 + 1e-9, `${where}: ${chars} characters`);
    // The range is rounded to the tenth inside 45 and 75, so the opening may
    // sit up to a tenth outside it; the drag's clamp takes that up.
    const { min, max } = measureRange(face);
    assert.ok(measure >= min - 0.1 && measure <= max + 0.1, `${where}: ${measure}`);
  }
});

test("the pre-paint script is handed every face's range", () => {
  assert.deepEqual(Object.keys(MEASURE_RANGES), Object.keys(FIRST_PAINT.ch));
  assert.deepEqual(Object.keys(CHAR), Object.keys(FIRST_PAINT.ch));
  for (const face of Object.keys(FIRST_PAINT.ch)) assert.deepEqual(FIRST_PAINT.range[face], measureRange(face), face);
});

test("a measure reads as the face's characters: 48 is 57 in Source Sans 3, 70 in Atkinson, 33 in OpenDyslexic", () => {
  assert.equal(Math.round(measureChars(48)), 57);
  assert.equal(Math.round(measureChars(48, "atkinson")), 70);
  assert.equal(Math.round(measureChars(48, "dyslexic")), 33);
  near(measureChars(48, "atkinson"), (48 * FIRST_PAINT.ch.atkinson) / CHAR.atkinson);
});

/* ── The column a chapter opens at (Featherboa's Phase 5) ───────────────── */

// SZ-13 ("Three columns, always the same widths"): a 220 quiet side, the
// text at 660 held to 45 to 75 of the face's characters, and a 320 margin,
// centered together. With the Study preview on, a chapter opens at the same
// column, the Notebook open or closed, so opening it changes no width.
const defaultChar = CHAR[""] * FIRST_PAINT.body * 16; // Source Sans 3 at Medium

test("openingColumn: at 1440 (a 1425px page) the page reads 220, 660 and 320, centered together", () => {
  const at = openingColumn({ viewport: 1425, char: defaultChar });
  assert.equal(at.width, 660);
  const textLeft = at.left + FIRST_PAINT.pad / 2;
  const textRight = textLeft + at.width;
  assert.equal(textLeft, 332.5);
  // The three columns are 1200 wide, which leaves 112.5 of page on each side.
  assert.equal(textLeft - 220, 112.5);
  assert.equal(1425 - (textRight + 320), 112.5);
  assert.equal(at.right, textRight + FIRST_PAINT.pad / 2);
});

// SZ-20: a computer's 320 margin holds the notes and footnotes beside the
// line, so from an 1100px window (FIRST_PAINT.computer, the media query's
// width, its scrollbar included) the quiet side gives way and the margin
// keeps its 320. Each window here is its page and a 15px scrollbar.
test("openingColumn: from an 1100px window the quiet side gives way and the margin keeps its 320 (SZ-20)", () => {
  const textOf = (viewport, windowWidth, char = defaultChar) => {
    const at = openingColumn({ viewport, windowWidth, char });
    return { left: at.left + FIRST_PAINT.pad / 2, right: at.right - FIRST_PAINT.pad / 2 };
  };
  // 1100 (a 1085px page): the text runs 105 to 765, the margin's 320 beside it.
  assert.deepEqual(textOf(1085, 1100), { left: 105, right: 765 });
  // Up to the three columns' 1200 the text ends 320 from the page's right edge.
  for (const viewport of [1085, 1135, 1185, 1199]) assert.equal(viewport - textOf(viewport, viewport + 15).right, 320, String(viewport));
  // From a 1200px page the three are centered together, as at 1440, and the
  // two rules meet there without a jump.
  assert.deepEqual(textOf(1200, 1215), { left: 220, right: 880 });
  near(textOf(1199.999, 1215).left, 220, 1e-2);
  // Under 1100 the column is centered, as on a tablet: a jump at 1100, where
  // the notes move from a panel into the margin.
  assert.deepEqual(textOf(1084, 1099), { left: 212, right: 872 });
  // The window counts, not the page: the same 1090px page is a computer's in
  // a 1105px window and a tablet's with no scrollbar.
  assert.equal(textOf(1090, 1105).left, 110);
  assert.equal(textOf(1090, 1090).left, 215);
  assert.equal(openingColumn({ viewport: 1090, char: defaultChar }).left, textOf(1090, 1090).left - FIRST_PAINT.pad / 2, "the page's width, when no window is given");
  // The box keeps FIRST_PAINT.keepLeft on its left: OpenDyslexic's 45
  // characters at Large (784px) and Extra large (901px) start 54px in, the
  // margin taking what's left; a tablet's window has no such floor, its
  // column centered. The Read page's panes keep more (KEEP_LEFT), so there
  // the column gives way toward 660 for the Notebook beside it (Q146).
  const dys = (size) => CHAR.dyslexic * FIRST_PAINT.scale[size] * FIRST_PAINT.body * 16;
  for (const size of ["lg", "xl"]) {
    const wide = openingColumn({ viewport: 1085, windowWidth: 1100, char: dys(size) });
    assert.equal(wide.left, FIRST_PAINT.keepLeft, size);
    const ch = FIRST_PAINT.ch.dyslexic * FIRST_PAINT.scale[size] * FIRST_PAINT.body * 16;
    const fp = firstPaint({ viewport: 1085, windowWidth: 1100, ch, char: dys(size) });
    assert.equal(fp.panes, true, size);
    assert.equal(fp.widths.width, MIN_WIDTH, size);
  }
  near(openingColumn({ viewport: 1084, windowWidth: 1099, char: dys("xl") }).left, (1084 - 901 - FIRST_PAINT.pad) / 2, 1);
});

test("openingColumn: 660px, held to 45 to 75 of the face's characters", () => {
  const px = (face, size) => FIRST_PAINT.char[face] * FIRST_PAINT.scale[size] * FIRST_PAINT.body * 16;
  // Source Sans 3 and Atkinson at Medium: 660 is 74 and 70 of their characters.
  assert.equal(openingColumn({ viewport: 1800, char: px("", "") }).width, 660);
  assert.equal(openingColumn({ viewport: 1800, char: px("atkinson", "") }).width, 660);
  // At Small 660 would pass 75 of Source Sans 3's: the column is 75 of them.
  near(openingColumn({ viewport: 1800, char: px("", "sm") }).width, 75 * px("", "sm"), 1e-9);
  // OpenDyslexic's 45 are wider than 660 from Medium up: the column is 45 of them.
  near(openingColumn({ viewport: 1800, char: px("dyslexic", "") }).width, 45 * px("dyslexic", ""), 1e-9);
  near(openingColumn({ viewport: 1800, char: px("dyslexic", "xl") }).width, 45 * px("dyslexic", "xl"), 1e-9);
});

test("a chapter opens at 74 characters a line in Source Sans 3, 70 in Atkinson and 45 in OpenDyslexic, at Medium", () => {
  const px = FIRST_PAINT.body * 16;
  for (const [face, chars] of [["", 74], ["atkinson", 70], ["dyslexic", 45]]) {
    const { width } = openingColumn({ viewport: 1800, char: CHAR[face] * px });
    assert.equal(Math.round(measureChars(width / (FIRST_PAINT.ch[face] * px), face)), chars, face || "default");
  }
});

test("with room to spare, the notebook sits EDGE from the window's edge at the kept width and the column ends GAP before it", () => {
  const at = withWidths(1280, 52, 320);
  assert.equal(at.over, false);
  assert.equal(at.measure, 52);
  assert.equal(at.width, 320);
  assert.equal(at.panelLeft + at.width, 1280 - EDGE);
  assert.equal(at.columnRight, at.panelLeft - GAP);
  near(at.columnRight - at.columnLeft, columnBox(52), TOL, "the column's box is measure x ch plus its padding");
  assert.ok(at.columnLeft > 0, "what is left over is the left margin");
});

test("a 1171px window with a kept 48 and a 280px notebook places both whole, the notebook EDGE from the window's edge", () => {
  const at = withWidths(1171, 48, MIN_WIDTH);
  assert.equal(at.over, false);
  assert.equal(at.panelLeft, 875);
  assert.equal(at.columnRight, 851);
  assert.equal(at.measure, 48);
  assert.equal(at.width, 280);
  near(at.columnLeft, 851 - columnBox(48));
});

test("the left margin is whatever is left: it shrinks first, while the measure and the notebook keep their widths", () => {
  // 48 and 380 need 957.04px between parentLeft and the window's edge, less
  // EDGE and GAP: the margin is gone at a 997.04px window.
  for (const viewport of [1400, 1200, 1100, 1000]) {
    const at = withWidths(viewport, 48, 380);
    assert.equal(at.over, false, `${viewport}px`);
    assert.equal(at.measure, 48, `${viewport}px`);
    assert.equal(at.width, 380, `${viewport}px`);
    near(at.columnLeft, viewport - EDGE - 380 - GAP - columnBox(48), TOL, `${viewport}px: columnLeft`);
    assert.ok(at.columnLeft >= 0, `${viewport}px: the column stays inside its containing box`);
  }
  // Each step in is paid for by the margin alone.
  const wide = withWidths(1200, 48, 380);
  const narrow = withWidths(1100, 48, 380);
  near(wide.columnLeft - narrow.columnLeft, 100);
  near(wide.panelLeft - narrow.panelLeft, 100);
});

test("with the left margin gone, the notebook narrows, and the column's left edge stays at parentLeft", () => {
  const a = withWidths(950, 48, 380);
  assert.equal(a.over, false);
  assert.equal(a.measure, 48, "the LIT keeps its measure while the notebook can still give");
  assert.equal(a.width, 333); // 380 less the 47.04 the window is short
  near(a.columnLeft, 0, ROUNDING);
  // The width is whole pixels but panelLeft is placed with the unrounded one,
  // so the panel's right edge is EDGE from the window's, to half a pixel.
  near(a.panelLeft + a.width, 950 - EDGE, 0.5);

  const b = withWidths(900, 48, 380);
  assert.equal(b.measure, 48);
  assert.equal(b.width, 283);
  near(b.columnLeft, 0, ROUNDING);

  // At 897.04px the notebook is exactly as narrow as it may be.
  const c = withWidths(897.04, 48, 380);
  assert.equal(c.measure, 48);
  assert.equal(c.width, MIN_WIDTH);
  near(c.columnLeft, 0, ROUNDING);
});

test("the notebook never narrows below MIN_WIDTH, however narrow the window", () => {
  for (const viewport of [890, 850, 800, 761]) {
    const at = withWidths(viewport, 48, 380);
    assert.equal(at.width, MIN_WIDTH, `${viewport}px`);
    assert.equal(at.panelLeft, viewport - EDGE - MIN_WIDTH, `${viewport}px`);
  }
});

test("once the notebook is at MIN_WIDTH, the LIT's measure narrows, and the column still ends GAP before the notebook", () => {
  const at = withWidths(800, 48, 380);
  assert.equal(at.over, false);
  assert.equal(at.width, MIN_WIDTH);
  // 960.04... less the 100px the notebook gave leaves 97.04px for the LIT:
  // 97.04 / 11.355 = 8.55 measure units.
  assert.equal(at.measure, 39.5);
  near(at.columnLeft, 0, ROUNDING);
  assert.equal(at.columnRight, at.panelLeft - GAP);

  // At 781px the LIT is just at its narrowest: 37.8 x 11.355 + 32 + 280
  // leaves 0.2px over, under the half pixel that would be over.
  const edge = withWidths(781, 48, 380);
  assert.equal(edge.over, false);
  assert.equal(edge.measure, MIN_MEASURE);
  assert.equal(edge.width, MIN_WIDTH);
});

test("the LIT never narrows below MIN_MEASURE, and past that the widths no longer fit", () => {
  const at = withWidths(740, 48, 380);
  assert.equal(at.over, true);
  assert.equal(at.measure, MIN_MEASURE);
  assert.equal(at.width, MIN_WIDTH);
  assert.equal(at.panelLeft, 740 - EDGE - MIN_WIDTH);
  assert.ok(at.columnLeft < 0, "the column would have to start left of its containing box");

  const narrower = withWidths(600, 70, 440);
  assert.equal(narrower.over, true);
  assert.equal(narrower.measure, MIN_MEASURE);
  assert.equal(narrower.width, MIN_WIDTH);
});

test("a shortfall under half a pixel is not over", () => {
  // ch 10 and pad 30 keep the sums round: 37.8 x 10 + 30 + 280 = 688px, and
  // EDGE + GAP = 40, so a 728px window fits it exactly.
  const fits = (viewport) => placeWithWidths({
    viewport, parentLeft: 0, ch: 10, pad: 30, measure: MIN_MEASURE, width: MIN_WIDTH,
  });
  assert.equal(fits(728).over, false);
  assert.equal(fits(727.6).over, false, "0.4px short");
  assert.equal(fits(727.4).over, true, "0.6px short");
});

test("as the window narrows, things give way in order: margin, then notebook, then LIT, then over", () => {
  const kept = { measure: 48, width: 380 };
  let previous = null;
  for (let viewport = 1500; viewport >= 600; viewport -= 5) {
    const at = withWidths(viewport, kept.measure, kept.width);
    // Nothing is ever wider than what was kept, or narrower than its floor.
    assert.ok(at.measure <= kept.measure && at.measure >= MIN_MEASURE, `${viewport}px: measure`);
    assert.ok(at.width <= kept.width && at.width >= MIN_WIDTH, `${viewport}px: width`);
    // The LIT only narrows once the notebook has given all it can.
    if (at.measure < kept.measure) assert.equal(at.width, MIN_WIDTH, `${viewport}px: LIT narrowed early`);
    // The notebook only narrows once the left margin is gone.
    if (at.width < kept.width && !at.over) near(at.columnLeft, 0, ROUNDING, `${viewport}px: notebook narrowed early`);
    // The window only gives out once both are at their floors.
    if (at.over) {
      assert.equal(at.measure, MIN_MEASURE, `${viewport}px`);
      assert.equal(at.width, MIN_WIDTH, `${viewport}px`);
    }
    // And it only ever gets worse as the window narrows.
    if (previous) {
      assert.ok(at.measure <= previous.measure, `${viewport}px: measure`);
      assert.ok(at.width <= previous.width, `${viewport}px: width`);
      assert.ok(!previous.over || at.over, `${viewport}px: over comes back`);
    }
    previous = at;
  }
  assert.equal(previous.over, true, "a 600px window cannot hold them");
});

test("a wider window brings the reader's widths back, since nothing kept is changed", () => {
  const narrow = withWidths(800, 48, 380);
  assert.notEqual(narrow.measure, 48);
  const wide = withWidths(1400, 48, 380);
  assert.equal(wide.measure, 48);
  assert.equal(wide.width, 380);
});

test("parentLeft is the furthest left the column goes", () => {
  // The same 48 / 380 that leave a 0px margin in a 997.04px window leave 0px
  // of it in a 1037.04px window when the column's box starts 40px in.
  const at = withWidths(1037.04, 48, 380, 40);
  assert.equal(at.over, false);
  assert.equal(at.measure, 48);
  assert.equal(at.width, 380);
  near(at.columnLeft, 40, ROUNDING);
  // One pixel less and the notebook has to give it.
  const less = withWidths(1036.04, 48, 380, 40);
  assert.equal(less.measure, 48);
  assert.equal(less.width, 379);
  near(less.columnLeft, 40, ROUNDING);
});

test("a kept measure outside its face's range is clamped", () => {
  const tooWide = withWidths(2600, 100, 320);
  assert.equal(tooWide.measure, MAX_MEASURE);
  near(tooWide.columnRight - tooWide.columnLeft, columnBox(MAX_MEASURE));

  const tooNarrow = withWidths(2600, 10, 320);
  assert.equal(tooNarrow.measure, MIN_MEASURE);
  near(tooNarrow.columnRight - tooNarrow.columnLeft, columnBox(MIN_MEASURE));

  // The limits themselves are allowed.
  assert.equal(withWidths(2600, MIN_MEASURE, 320).measure, MIN_MEASURE);
  assert.equal(withWidths(2600, MAX_MEASURE, 320).measure, MAX_MEASURE);
});

test("a measure kept in one face is held to another's range, and comes back in its own", () => {
  // 60 is 72 characters in Source Sans 3 but 88 in Atkinson, whose widest is
  // 51.3; 40 is 27 of OpenDyslexic's, whose narrowest is 66.3 (45 of them).
  const at = (measure, face) =>
    placeWithWidths({ viewport: 2600, parentLeft: 0, ch: CH, pad: PAD, measure, width: 320, range: measureRange(face) });
  assert.equal(at(60, "atkinson").measure, 51.3);
  assert.equal(at(40, "dyslexic").measure, 66.3);
  assert.equal(at(60, "").measure, 60);
  assert.equal(at(40, "").measure, 40);
  assert.equal(at(100, "dyslexic").measure, 100, "OpenDyslexic's 75 characters reach 110.4");
});

test("the drags keep to the face's range", () => {
  const atkinson = measureRange("atkinson");
  const dyslexic = measureRange("dyslexic");
  assert.equal(dragTextEdge({ measure: 48, dx: -1000, ch: CH, range: atkinson }), 51.3);
  assert.equal(dragTextEdge({ measure: 48, dx: 1000, ch: CH, range: atkinson }), 30.8);
  assert.equal(dragTextEdge({ measure: 70, dx: 1000, ch: CH, range: dyslexic }), 66.3);
  assert.equal(dragTextEdge({ measure: 70, dx: -1000, ch: CH, range: dyslexic, maxMeasure: 90 }), 90);
  assert.equal(dragNotebookEdge({ measure: 48, width: 900, dx: 2000, ch: CH, range: atkinson }).measure, 51.3);
  assert.equal(dragNotebookEdge({ measure: 70, width: 380, dx: -1000, ch: CH, range: dyslexic }).measure, 66.3);
  assert.equal(widestMeasure({ viewport: 2600, parentLeft: 0, ch: CH, pad: PAD, width: 280, range: atkinson }), 51.3);
  assert.equal(widestMeasure({ viewport: 2600, parentLeft: 0, ch: CH, pad: PAD, width: 280, range: dyslexic }), 110.4);
});

test("a kept width under MIN_WIDTH is clamped to it", () => {
  const at = withWidths(1280, 48, 100);
  assert.equal(at.width, MIN_WIDTH);
  assert.equal(at.panelLeft, 1280 - EDGE - MIN_WIDTH);
  assert.equal(at.columnRight, at.panelLeft - GAP);
});

test("widthsFromLayout: the notebook is made to reach the window's edge", () => {
  // The ordinary placement stops the panel at MAX_WIDTH beside the text; the
  // first drag starts from the width that reaches EDGE from the window's edge.
  assert.deepEqual(widthsFromLayout({ viewport: 1280, measure: 48, panelLeft: 840 }), { measure: 48, width: 424 });
  assert.deepEqual(widthsFromLayout({ viewport: 1171, measure: 48, panelLeft: 875 }), { measure: 48, width: 280 });
});

test("widthsFromLayout: the notebook is never under MIN_WIDTH", () => {
  // A floating notebook or a 220px-wide panel measures narrower than 280.
  assert.equal(widthsFromLayout({ viewport: 1000, measure: 48, panelLeft: 900 }).width, MIN_WIDTH);
  assert.equal(widthsFromLayout({ viewport: 1171, measure: 48, panelLeft: 1000 }).width, MIN_WIDTH);
});

test("widthsFromLayout: the measure is rounded to a tenth", () => {
  assert.equal(widthsFromLayout({ viewport: 1171, measure: 47.96, panelLeft: 875 }).measure, 48);
  assert.equal(widthsFromLayout({ viewport: 1171, measure: 47.94, panelLeft: 875 }).measure, 47.9);
  assert.equal(widthsFromLayout({ viewport: 1171, measure: 52.04, panelLeft: 875 }).measure, 52);
});

test("widthsFromLayout: the widths it gives place the panel where it was", () => {
  const kept = widthsFromLayout({ viewport: 1280, measure: 52, panelLeft: 900 });
  const at = withWidths(1280, kept.measure, kept.width);
  assert.equal(at.panelLeft, 900);
  assert.equal(at.width, kept.width);
});

test("dragTextEdge: dragging right narrows the LIT by dx / ch, and left widens it", () => {
  assert.equal(dragTextEdge({ measure: 48, dx: 0, ch: CH }), 48);
  assert.equal(dragTextEdge({ measure: 48, dx: CH, ch: CH }), 47);
  assert.equal(dragTextEdge({ measure: 48, dx: 5 * CH, ch: CH }), 43);
  assert.equal(dragTextEdge({ measure: 48, dx: -CH, ch: CH }), 49);
  assert.equal(dragTextEdge({ measure: 48, dx: -2 * CH, ch: CH }), 50);
});

test("dragTextEdge: the result is kept to a tenth", () => {
  // 20px is 1.761 measure units.
  assert.equal(dragTextEdge({ measure: 48, dx: 20, ch: CH }), 46.2);
  assert.equal(dragTextEdge({ measure: 48, dx: -20, ch: CH }), 49.8);
});

test("dragTextEdge: it stops at MIN_MEASURE however far it is dragged right", () => {
  assert.equal(dragTextEdge({ measure: 48, dx: 1000, ch: CH }), MIN_MEASURE);
  assert.equal(dragTextEdge({ measure: MIN_MEASURE, dx: 50, ch: CH }), MIN_MEASURE);
});

test("dragTextEdge: it stops at maxMeasure, the point where the left margin is gone", () => {
  assert.equal(dragTextEdge({ measure: 48, dx: -1000, ch: CH, maxMeasure: 60 }), 60);
  assert.equal(dragTextEdge({ measure: 48, dx: -2 * CH, ch: CH, maxMeasure: 60 }), 50, "short of the limit it follows the pointer");
  assert.equal(dragTextEdge({ measure: 60, dx: -50, ch: CH, maxMeasure: 60 }), 60);
});

test("dragTextEdge: it stops at MAX_MEASURE when maxMeasure is larger, or not given", () => {
  assert.equal(dragTextEdge({ measure: 48, dx: -1000, ch: CH, maxMeasure: 90 }), MAX_MEASURE);
  assert.equal(dragTextEdge({ measure: 48, dx: -1000, ch: CH }), MAX_MEASURE);
});

test("dragTextEdge: a maxMeasure under MIN_MEASURE still leaves the LIT at MIN_MEASURE", () => {
  assert.equal(dragTextEdge({ measure: 40, dx: -1000, ch: CH, maxMeasure: 30 }), MIN_MEASURE);
});

test("dragNotebookEdge: dragging right narrows the notebook and widens the LIT by the same px", () => {
  const d = 5 * CH; // 56.775px
  const at = dragNotebookEdge({ measure: 48, width: 380, dx: d, ch: CH });
  assert.equal(at.measure, 53);
  assert.equal(at.width, Math.round(380 - d));
  assert.equal(at.width, 323);
});

test("dragNotebookEdge: dragging left widens the notebook and narrows the LIT by the same px", () => {
  const at = dragNotebookEdge({ measure: 48, width: 380, dx: -3 * CH, ch: CH });
  assert.equal(at.measure, 45);
  assert.equal(at.width, Math.round(380 + 3 * CH));
});

test("dragNotebookEdge: the LIT's box and the notebook together keep their width, within rounding", () => {
  const before = columnBox(48) + 380;
  for (const dx of [-120, -57, -10, 0, 8, 33, 61, 99]) {
    const at = dragNotebookEdge({ measure: 48, width: 380, dx, ch: CH });
    const after = columnBox(at.measure) + at.width;
    // A tenth of a measure unit (1.1px) and half a pixel is all rounding can add.
    near(after, before, 1.1 + 0.5, `dx ${dx}: ${after} against ${before}`);
  }
});

test("dragNotebookEdge: the column's left edge stays put", () => {
  // The column ends GAP before the notebook, so if the box and the notebook
  // together are unchanged, so is the left edge.
  const viewport = 1280;
  const start = withWidths(viewport, 48, 380);
  const dragged = dragNotebookEdge({ measure: 48, width: 380, dx: 4 * CH, ch: CH });
  const after = withWidths(viewport, dragged.measure, dragged.width);
  near(after.columnLeft, start.columnLeft, 1.6);
});

test("dragNotebookEdge: the notebook stops at MIN_WIDTH", () => {
  const at = dragNotebookEdge({ measure: 48, width: 380, dx: 1000, ch: CH });
  assert.equal(at.width, MIN_WIDTH);
  near(at.measure, 48 + (380 - MIN_WIDTH) / CH, 0.05 + TOL);

  const already = dragNotebookEdge({ measure: 48, width: MIN_WIDTH, dx: 50, ch: CH });
  assert.deepEqual(already, { measure: 48, width: MIN_WIDTH });
});

test("dragNotebookEdge: the LIT stops at MAX_MEASURE", () => {
  const at = dragNotebookEdge({ measure: 60, width: 500, dx: 1000, ch: CH });
  assert.equal(at.measure, MAX_MEASURE);
  assert.equal(at.width, Math.round(500 - (MAX_MEASURE - 60) * CH));
  assert.ok(at.width > MIN_WIDTH, "the notebook still has width to spare when the LIT is the limit");

  const already = dragNotebookEdge({ measure: MAX_MEASURE, width: 400, dx: 50, ch: CH });
  assert.deepEqual(already, { measure: MAX_MEASURE, width: 400 });
});

test("dragNotebookEdge: dragging left stops when the LIT reaches MIN_MEASURE", () => {
  const at = dragNotebookEdge({ measure: 48, width: 380, dx: -1000, ch: CH });
  assert.equal(at.measure, MIN_MEASURE);
  assert.equal(at.width, Math.round(380 + (48 - MIN_MEASURE) * CH));

  const already = dragNotebookEdge({ measure: MIN_MEASURE, width: 380, dx: -50, ch: CH });
  assert.deepEqual(already, { measure: MIN_MEASURE, width: 380 });
});

test("dragNotebookEdge: no drag changes nothing", () => {
  assert.deepEqual(dragNotebookEdge({ measure: 48, width: 380, dx: 0, ch: CH }), { measure: 48, width: 380 });
});

test("widestMeasure: it is the measure at which the column's left edge reaches parentLeft", () => {
  // (1000 - EDGE - GAP - 280 - 32) / 11.355 = 57.07
  const widest = widestMeasure({ viewport: 1000, parentLeft: 0, ch: CH, pad: PAD, width: 280 });
  assert.equal(widest, 57.1);
  const at = withWidths(1000, widest, 280);
  near(at.columnLeft, 0, ROUNDING, "the column starts at parentLeft, to the tenth the measure is kept to");
  assert.equal(at.measure, widest, "and the window holds it without anything giving way");
});

test("widestMeasure: it counts parentLeft and the notebook's width", () => {
  const base = widestMeasure({ viewport: 1000, parentLeft: 0, ch: CH, pad: PAD, width: 280 });
  const inset = widestMeasure({ viewport: 1000, parentLeft: 40, ch: CH, pad: PAD, width: 280 });
  const wider = widestMeasure({ viewport: 1000, parentLeft: 0, ch: CH, pad: PAD, width: 380 });
  near(base - inset, 40 / CH, 0.1 + TOL);
  near(base - wider, 100 / CH, 0.1 + TOL);
  // Fixing the answer for the inset case.
  const at = withWidths(1000, inset, 280, 40);
  near(at.columnLeft, 40, ROUNDING);
});

test("widestMeasure: it is capped at MAX_MEASURE", () => {
  // At 1171px with the 280px notebook it is 72.13.
  assert.equal(widestMeasure({ viewport: 1171, parentLeft: 0, ch: CH, pad: PAD, width: 280 }), MAX_MEASURE);
  assert.equal(widestMeasure({ viewport: 2400, parentLeft: 0, ch: CH, pad: PAD, width: 280 }), MAX_MEASURE);
});

test("widestMeasure: it is the most dragTextEdge lets the LIT widen to", () => {
  const maxMeasure = widestMeasure({ viewport: 1100, parentLeft: 0, ch: CH, pad: PAD, width: 320 });
  assert.ok(maxMeasure < MAX_MEASURE);
  assert.equal(dragTextEdge({ measure: 40, dx: -2000, ch: CH, maxMeasure }), maxMeasure);
});

/* ── Before first paint (BA25, BA30) ─────────────────────────────────── */

// px per measure unit on Chapter View for every font and size, at two root sizes.
const chs = Object.values(FIRST_PAINT.ch).flatMap((c) =>
  Object.values(FIRST_PAINT.scale).flatMap((s) => [16, 20].map((root) => c * s * FIRST_PAINT.body * root)),
);

/**
 * The column a chapter opens at in a page `viewport` wide (in a window
 * `windowWidth` wide, as the media query reads it), as margin.js measures it
 * once moved left by `shift`.
 */
function opening(viewport, char, shift = 0, windowWidth = viewport) {
  const { left, right } = openingColumn({ viewport, windowWidth, char });
  return { viewport, column: { left: left - shift, right: right - shift }, main: { left: 0 }, shift };
}

// BS-15 (Featherboa's Phase 5): the open notebook keeps its room, so firstPaint
// stamps expanded in every window, including where it floats (once BA25).
test("BS-15: firstPaint stamps the open notebook expanded in every window, and places it where placeInMargin does", () => {
  for (const { ch, char } of sized) {
    for (let viewport = 600; viewport <= 1800; viewport += 3) {
      const windowWidth = viewport + 15; // a scrollbar's
      const at = placeInMargin({ ...opening(viewport, char, 0, windowWidth), keepLeft: KEEP_LEFT });
      const fp = firstPaint({ viewport, windowWidth, ch, char });
      assert.equal(fp.expanded, true, `${ch} ${viewport}`);
      // No widths, save a column given way toward 660 where the margin can't
      // hold the Notebook (Q146).
      const given = at.over ? giveWay({ viewport, ch, char }) : null;
      assert.deepEqual(fp.widths, given && { measure: given.measure, width: given.width }, `${ch} ${viewport}`);
      // Where the margin can't hold it, the column stays where the page puts it.
      if (at.over) assert.equal(fp.shift, 0, `${ch} ${viewport}`);
    }
  }
});

/* ── The column's move, before first paint (E137) ────────────────────── */

// BVJ, 2026-11-17: with the Notebook open in a window about 1120px wide, each
// chapter painted with its column centered and moved it left when the desk's
// code arrived. firstPaint now says how far placeInMargin will move it, and
// Layout.astro's pre-paint script stamps that (test/desk-prepaint.test.js).

test("E137: firstPaint's move is the one placeInMargin makes, for every font, size and window", () => {
  for (const { ch, char } of sized) {
    // With a classic scrollbar and with none: SZ-20's breakpoint is the
    // window's, so the pages either side of 1100 open both ways.
    for (const scrollbar of [0, 15]) {
      for (let viewport = 600; viewport <= 1800; viewport += 1) {
        const windowWidth = viewport + scrollbar;
        const m = { ...opening(viewport, char, 0, windowWidth), keepLeft: KEEP_LEFT };
        const at = placeInMargin(m);
        const fp = firstPaint({ viewport, windowWidth, ch, char });
        const where = `${ch} ${viewport} ${scrollbar}`;
        if (at.over) {
          // It floats: still stamped expanded (BS-15), but no move, since the
          // tab's own (placeFloating) is another, smaller one, made by the
          // first stage; and not the Read page's panes. Save where the
          // column opens wider than 660 and gives way toward it (Q146): the
          // panes, placed as widths are, with no move.
          const given = giveWay({ viewport, ch, char });
          if (given) {
            assert.deepEqual(fp.widths, { measure: given.measure, width: given.width }, where);
            assert.equal(fp.panes, true, where);
            assert.equal(fp.shift, 0, where);
            near(fp.center, (given.columnLeft + given.columnRight) / 2, 1e-9);
          } else assert.deepEqual(fp, { expanded: true, panes: false, widths: null, shift: 0, center: null }, where);
          continue;
        }
        assert.equal(fp.panes, true, where);
        assert.equal(fp.shift, at.shift, where);
        // Where it stays where the page puts it there is no center to stamp:
        // margin.js's first placement sets it.
        if (at.shift === 0) assert.equal(fp.center, null, where);
        else near(fp.center, (m.column.left + m.column.right) / 2 - at.shift, 1e-9);
        // A page painted with that move is left alone by the first placement:
        // margin.js measures the moved column and hands placeInMargin the move.
        assert.equal(placeInMargin({ ...opening(viewport, char, fp.shift, windowWidth), keepLeft: KEEP_LEFT }).shift, fp.shift, where);
      }
    }
  }
});

test("E137: the moves at an 1100px, a 1200px, a 1280px and a 1440px window, in three faces, at Medium and Extra large", () => {
  // The column's font size in px at a text size, at the default root size.
  const px = (size) => FIRST_PAINT.scale[size] * FIRST_PAINT.body * 16;
  // Each window less a 15px scrollbar. Source Sans 3 and Atkinson keep the
  // 660 column at both sizes, so they move alike: 16px wherever the column
  // keeps the whole 320 margin (SZ-20), which leaves the panel 264 beside the
  // column's padding, the gap and the edge, short of its 280 by that.
  // OpenDyslexic's column is 45 of its characters, wider than 660, and wider
  // again at Extra large. "given": with no room to move, the column gives
  // way toward 660 for the Notebook (Q146), placed as widths are; until then
  // the Notebook floated over the ends of its lines.
  const cases = [
    ["Source Sans 3, Medium", "", "", [16, 16, 0, 0]],
    ["Source Sans 3, Extra large", "", "xl", [16, 16, 0, 0]],
    ["Atkinson, Medium", "atkinson", "", [16, 16, 0, 0]],
    ["Atkinson, Extra large", "atkinson", "xl", [16, 16, 0, 0]],
    ["OpenDyslexic, Medium", "dyslexic", "", ["given", 16, 6, 0]],
    ["OpenDyslexic, Extra large", "dyslexic", "xl", ["given", "given", "given", 16]],
  ];
  for (const [name, font, size, moves] of cases) {
    const ch = FIRST_PAINT.ch[font] * px(size);
    const char = CHAR[font] * px(size);
    [1085, 1185, 1265, 1425].forEach((viewport, i) => {
      const windowWidth = viewport + 15;
      const fp = firstPaint({ viewport, windowWidth, ch, char });
      const where = `${name} ${viewport}`;
      assert.equal(fp.expanded, true, where);
      if (moves[i] === "given") {
        assert.equal(placeInMargin({ ...opening(viewport, char, 0, windowWidth), keepLeft: KEEP_LEFT }).over, true, where);
        assert.equal(fp.panes, true, where);
        assert.equal(fp.shift, 0, where);
        assert.equal(fp.widths.width, MIN_WIDTH, where);
        // Narrower than its 45 characters, and never under 660.
        const text = fp.widths.measure * ch;
        assert.ok(text < LINE_CHARS.min * char && text > 660 - ch / 10, where);
        return;
      }
      assert.equal(fp.shift, moves[i], where);
      const { left, right } = openingColumn({ viewport, windowWidth, char });
      assert.equal(fp.center, moves[i] ? (left + right) / 2 - moves[i] : null, where);
    });
  }
  // BVJ's window, about 1120px: 1105px of page. The column moved 111px there
  // while the margin gave way first; keeping the 320, it moves 16.
  assert.equal(firstPaint({ viewport: 1105, windowWidth: 1120, ch: FIRST_PAINT.ch[""] * px(""), char: defaultChar }).shift, 16);
  // A 1099px window is a tablet's: centered, the column moves as far as the panel needs.
  assert.equal(firstPaint({ viewport: 1084, windowWidth: 1099, ch: FIRST_PAINT.ch[""] * px(""), char: defaultChar }).shift, 124);
});

test("E137: the move ends where the margin holds the notebook, a 1232px page (about 1247px windows) at the default font and size", () => {
  const ch = FIRST_PAINT.ch[""] * FIRST_PAINT.body * 16;
  // From a 1200px page the three columns are centered together and the
  // margin grows past 320, so the move shrinks from 16 to none.
  assert.equal(firstPaint({ viewport: 1199, windowWidth: 1214, ch, char: (ch * CHAR[""]) / FIRST_PAINT.ch[""] }).shift, 16);
  assert.equal(firstPaint({ viewport: 1216, windowWidth: 1231, ch, char: (ch * CHAR[""]) / FIRST_PAINT.ch[""] }).shift, 8);
  assert.equal(firstPaint({ viewport: 1231, windowWidth: 1246, ch, char: (ch * CHAR[""]) / FIRST_PAINT.ch[""] }).shift, 1);
  assert.deepEqual(firstPaint({ viewport: 1232, windowWidth: 1247, ch, char: (ch * CHAR[""]) / FIRST_PAINT.ch[""] }), { expanded: true, panes: true, widths: null, shift: 0, center: null });
  // At 1440 nothing moves: the 320 margin holds the panel, 376px wide.
  assert.deepEqual(firstPaint({ viewport: 1425, ch, char: (ch * CHAR[""]) / FIRST_PAINT.ch[""] }), { expanded: true, panes: true, widths: null, shift: 0, center: null });
  const at = placeInMargin({ ...opening(1425, defaultChar), keepLeft: KEEP_LEFT });
  assert.deepEqual(at, { left: 1032.5, width: 376.5, shift: 0, over: false });
});

test("E137: the reader's widths move nothing, and say where the column's center is", () => {
  const ch = FIRST_PAINT.ch[""] * FIRST_PAINT.body * 16;
  for (const viewport of [1009, 1085, 1265, 1600]) {
    for (const kept of [{ measure: 50, width: 360 }, { measure: 40, width: 300 }, { measure: 72, width: 600 }]) {
      const lay = placeWithWidths({ viewport, parentLeft: 0, ch, pad: FIRST_PAINT.pad, keepLeft: KEEP_LEFT, ...kept });
      const fp = firstPaint({ viewport, ch, char: (ch * CHAR[""]) / FIRST_PAINT.ch[""], kept });
      const where = JSON.stringify({ viewport, kept });
      if (lay.over) {
        assert.deepEqual(fp, firstPaint({ viewport, ch, char: (ch * CHAR[""]) / FIRST_PAINT.ch[""] }), where);
        continue;
      }
      assert.equal(fp.shift, 0, where);
      near(fp.center, (lay.columnLeft + lay.columnRight) / 2, 1e-9);
    }
  }
});

// 897px until E81, when the column began keeping 38px on its left; 898px
// until Featherboa's Phase 5, when the column a chapter opens at widened
// from the desk's 48 measure (540px) to 660; 1050px until the Read page's
// three panes (BVJ, 2026-11-29), whose left pane keeps KEEP_LEFT (70px) for
// its icons. The panes fit wherever the page holds the column, KEEP_LEFT and
// the panel with its gap and edge, wherever the column opens, and a 1082px
// page is a tablet's window, the column centered and moved 125px for them.
test("BS-15: the default font and size float the notebook below a 1082px page, and it is stamped expanded either side", () => {
  const ch = FIRST_PAINT.ch[""] * FIRST_PAINT.body * 16;
  const char = (ch * CHAR[""]) / FIRST_PAINT.ch[""];
  for (const scrollbar of [0, 15]) {
    const below = firstPaint({ viewport: 1081, windowWidth: 1081 + scrollbar, ch, char });
    assert.deepEqual(below, { expanded: true, panes: false, widths: null, shift: 0, center: null });
    const at = firstPaint({ viewport: 1082, windowWidth: 1082 + scrollbar, ch, char });
    assert.equal(at.expanded, true);
    assert.equal(at.panes, true);
    assert.equal(at.shift, 125, "from a 1082px page the panes hold, the column moved");
  }
  // An 1100px window, a computer's: the column keeps the margin's 320 and
  // moves 16px for the Notebook, as before the panes.
  assert.deepEqual(firstPaint({ viewport: 1085, windowWidth: 1100, ch, char }), { expanded: true, panes: true, widths: null, shift: 16, center: 419 });
});

// E81 (BVJ, 2026-11-10): the left margin never gets too narrow for a
// footnote's Pin as a thumbtack alone; the opening column still keeps that.
test("FIRST_PAINT.keepLeft is the thumbtack's margin, less the column's own padding", () => {
  assert.equal(FIRST_PAINT.keepLeft, PIN_MARGIN - FIRST_PAINT.pad / 2);
});

// The Read page's three panes (BVJ, 2026-11-29): the left pane folds no
// narrower than its icons ("only wide enough to show the bookmark icon and
// note icon"), which every placement on a chapter keeps beside the column.
test("KEEP_LEFT is the left pane folded to its icons, less the column's own padding, plus the window's edge", () => {
  assert.equal(FIRST_PAINT.paneLeft, PANE_ICONS - FIRST_PAINT.pad / 2 + PANE_EDGE);
  assert.equal(KEEP_LEFT, FIRST_PAINT.paneLeft);
  assert.equal(PANE_ICONS, PANE_NOTE_GAP + CIRCLE + 6 + BOOKMARK_MARK);
  assert.ok(KEEP_LEFT >= FIRST_PAINT.keepLeft, "the pane holds a footnote's Pin too");
  // The circles clear the text's draggable edge, which lies in the column's
  // padding: their right edge is PANE_NOTE_GAP left of the text.
  const textStart = FIRST_PAINT.pad / 2; // from the column's left edge
  assert.ok(textStart - PANE_NOTE_GAP <= TEXT_HANDLE.inset, "the circles end before the line starts");
});

// E83: the line took the clicks meant for the right edge of a footnote's Pin.
test("E83: the text-width line lies between a footnote's Pin and the text", () => {
  const textStart = FIRST_PAINT.pad / 2; // from the column's left edge
  const pinRight = textStart - PILL_OFFSET;
  assert.ok(TEXT_HANDLE.inset >= pinRight, "it starts at or after Pin's right edge");
  assert.ok(TEXT_HANDLE.inset + TEXT_HANDLE.width <= textStart, "and ends before the text");
  assert.ok(TEXT_HANDLE.width >= 12, "and is still wide enough to take hold of");
});

test("E81: the column never moves further left than keepLeft allows", () => {
  for (let viewport = 500; viewport <= 1600; viewport += 7) {
    for (const width of [560, 620, 700]) {
      const m = { ...centred(viewport, width), keepLeft: KEEP_LEFT };
      const start = m.column.left;
      for (const at of [placeInMargin(m), placeFloating(m)]) {
        // Moved only where it started with more than the margin, and never past it.
        if (start <= KEEP_LEFT) assert.equal(at.shift, 0, `${viewport} ${width}`);
        else assert.ok(start - at.shift >= KEEP_LEFT - 0.5, `${viewport} ${width}`);
      }
    }
  }
});

test("E81: the reader's widths leave keepLeft beside the column", () => {
  const ch = 11.35548;
  for (let viewport = 700; viewport <= 1800; viewport += 13) {
    for (const kept of [{ measure: 72, width: 600 }, { measure: 48, width: 300 }, { measure: 36, width: 280 }]) {
      const m = { viewport, parentLeft: 0, ch, pad: 32, keepLeft: KEEP_LEFT };
      const lay = placeWithWidths({ ...m, ...kept });
      if (!lay.over) assert.ok(lay.columnLeft >= KEEP_LEFT - 1, JSON.stringify({ viewport, kept, lay }));
      // The text's line can't be dragged wider than that either.
      const widest = widestMeasure({ ...m, width: lay.width });
      const dragged = placeWithWidths({ ...m, measure: Math.max(MIN_MEASURE, widest), width: lay.width });
      if (!dragged.over) assert.ok(dragged.columnLeft >= KEEP_LEFT - 1, JSON.stringify({ viewport, kept, dragged }));
    }
  }
});

test("firstPaint keeps the widths placeWithWidths would apply, and places as if none were kept where they don't fit", () => {
  const kepts = [
    { measure: 48, width: 300 }, { measure: 60, width: 440 }, { measure: 72, width: 600 }, { measure: 36, width: 280 },
  ];
  for (const ch of chs) {
    for (const kept of kepts) {
      for (let viewport = 600; viewport <= 1800; viewport += 11) {
        const lay = placeWithWidths({ viewport, parentLeft: 0, ch, pad: FIRST_PAINT.pad, keepLeft: KEEP_LEFT, ...kept });
        const fp = firstPaint({ viewport, ch, char: (ch * CHAR[""]) / FIRST_PAINT.ch[""], kept });
        const where = JSON.stringify({ ch, kept, viewport });
        if (lay.over) {
          // No widths, or the column's own give-way (Q146).
          assert.deepEqual(fp, firstPaint({ viewport, ch, char: (ch * CHAR[""]) / FIRST_PAINT.ch[""] }), where);
        } else {
          assert.equal(fp.expanded, true, where);
          assert.deepEqual(fp.widths, { measure: lay.measure, width: lay.width }, where);
        }
      }
    }
  }
});

/* ── A column wider than 660 gives way for the Notebook (Q146) ─────── */

// BVJ, 2026-12-01, keeping Extra large in OpenDyslexic “as long as we have a
// fix that doesn't involve characters floating out of bounds”: where the
// Notebook can't sit beside OpenDyslexic's 45 characters, the column gives
// way toward 660 rather than the Notebook floating over the line ends.

test("Q146: only a column that opens wider than 660 gives way: at the default root size, OpenDyslexic's from Medium", () => {
  for (const { face, size, root, ch, char } of sized) {
    const wider = openingWidth(char) > FIRST_PAINT.col.text;
    const where = JSON.stringify({ face, size, root });
    // At 16px Source Sans 3 and Atkinson open at 660 at every size, and
    // OpenDyslexic's 45 characters are wider from Medium. A larger root
    // size widens more (Atkinson's 45 at Extra large and 20px are 678px).
    if (root === 16) assert.equal(wider, face === "dyslexic" && size !== "sm", where);
    if (wider) continue;
    for (let viewport = 600; viewport <= 1800; viewport += 5) assert.equal(giveWay({ viewport, ch, char }), null, `${where} ${viewport}`);
  }
});

test("Q146: the column gives way only as far as the Notebook needs, never under 660, the Notebook at MIN_WIDTH", () => {
  for (const { face, size, root, ch, char } of sized) {
    if (!(openingWidth(char) > FIRST_PAINT.col.text)) continue;
    for (let viewport = 900; viewport <= 1800; viewport += 1) {
      const given = giveWay({ viewport, ch, char });
      const where = JSON.stringify({ face, size, root, viewport });
      // Where even 660 leaves the Notebook no room, it floats, as in the
      // default face: under a 1082px page, its 280 and 660 with their
      // padding, gap, edge and left pane.
      const room = viewport - EDGE - GAP - KEEP_LEFT - FIRST_PAINT.pad - MIN_WIDTH;
      if (room < 660 - 0.5) {
        assert.equal(given, null, where);
        continue;
      }
      // Where its 45 characters fit beside the Notebook nothing gives (and
      // placeInMargin doesn't ask, since it moves the column instead).
      if (room >= openingWidth(char)) {
        near(given.measure * ch, openingWidth(char), ch / 10 + 1e-9, where);
        continue;
      }
      assert.ok(given, where);
      assert.equal(given.width, MIN_WIDTH, where);
      near(given.measure * ch, room, ch / 10 + 1e-9, where);
      assert.ok(given.measure * ch > 660 - ch / 10, where);
      // Placed as widths are: the Notebook EDGE from the window's edge, the
      // column GAP before it, the left pane kept.
      assert.equal(given.panelLeft, viewport - EDGE - MIN_WIDTH, where);
      assert.equal(given.columnRight, given.panelLeft - GAP, where);
      assert.ok(given.columnLeft >= KEEP_LEFT - ch / 10, where);
    }
  }
});

test("Q146: OpenDyslexic keeps the panes from the same 1082px page as the default face, at every size", () => {
  for (const size of ["", "lg", "xl"]) {
    const { ch, char } = chapterUnits({ face: "dyslexic", size, rootPx: 16 });
    for (const scrollbar of [0, 15]) {
      const at = (viewport) => firstPaint({ viewport, windowWidth: viewport + scrollbar, ch, char });
      assert.equal(at(1081).panes, false, `${size} ${scrollbar}`);
      assert.equal(at(1082).panes, true, `${size} ${scrollbar}`);
    }
  }
  // At Extra large in a 1280px window the text is about 42 of its characters,
  // 843px, beside a 280px Notebook; in a 1440px one its 45, moved 16px.
  const { ch, char } = chapterUnits({ face: "dyslexic", size: "xl", rootPx: 16 });
  const at1280 = firstPaint({ viewport: 1265, windowWidth: 1280, ch, char });
  assert.deepEqual(at1280.widths, { measure: 62, width: MIN_WIDTH });
  assert.equal(Math.round(measureChars(62, "dyslexic")), 42);
  const at1440 = firstPaint({ viewport: 1425, windowWidth: 1440, ch, char });
  assert.deepEqual([at1440.widths, at1440.shift], [null, 16]);
});

test("Q146: chapterUnits multiplies as the pre-paint script does", () => {
  for (const { face, size, root, ch, char } of sized) {
    const units = chapterUnits({ face, size, rootPx: root });
    assert.equal(units.ch, ch, JSON.stringify({ face, size, root }));
    assert.equal(units.char, char, JSON.stringify({ face, size, root }));
  }
  // An unknown face or size is the default's, as the script reads it.
  assert.deepEqual(chapterUnits({ face: "comic", size: "huge", rootPx: 16 }), chapterUnits({ rootPx: 16 }));
});

// FIRST_PAINT restates the stylesheets' numbers, since the pre-paint script
// works out the column's width before any stylesheet has loaded. A change
// to one of these needs the same change there.
test("FIRST_PAINT matches tokens.css, global.css and ScriptureLayout.astro", () => {
  const css = readFileSync(new URL("../src/styles/global.css", import.meta.url), "utf8");
  const tokens = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
  const layout = readFileSync(new URL("../src/layouts/ScriptureLayout.astro", import.meta.url), "utf8");
  const fix = "; update FIRST_PAINT in src/lib/desk-margin.mjs";
  const num = (re, src = css) => {
    const m = re.exec(src);
    assert.ok(m, `${re} wasn't found${fix}`);
    return m;
  };
  assert.equal(Number(num(/:root\s*\{[^}]*?--ch:\s*([\d.]+)em/, tokens).at(1)), FIRST_PAINT.ch[""], `Source Sans 3's --ch${fix}`);
  for (const font of ["dyslexic", "atkinson"]) {
    const re = new RegExp(String.raw`html\[data-font="${font}"\]\s*\{\s*--ch:\s*([\d.]+)em`);
    assert.equal(Number(num(re, tokens)[1]), FIRST_PAINT.ch[font], `${font}'s --ch${fix}`);
  }
  // --char, the unit of the 45 to 75 characters the text drags within
  // (measureRange), the same way.
  const fixChar = "; update CHAR in src/lib/desk-margin.mjs";
  assert.equal(Number(num(/:root\s*\{[^}]*?--char:\s*([\d.]+)em/, tokens).at(1)), CHAR[""], `Source Sans 3's --char${fixChar}`);
  for (const font of ["dyslexic", "atkinson"]) {
    const re = new RegExp(String.raw`html\[data-font="${font}"\]\s*\{\s*--ch:\s*[\d.]+em;\s*--char:\s*([\d.]+)em`);
    assert.equal(Number(num(re, tokens)[1]), CHAR[font], `${font}'s --char${fixChar}`);
  }
  for (const size of ["sm", "lg", "xl"]) {
    const re = new RegExp(String.raw`html\[data-size="${size}"\]\s*\{\s*--reading-scale:\s*calc\((\d+)\s*/\s*(\d+)\)`);
    const m = num(re);
    assert.equal(Number(m[1]) / Number(m[2]), FIRST_PAINT.scale[size], `${size}'s --reading-scale${fix}`);
  }
  assert.equal(Number(num(/--size-scripture:\s*([\d.]+)rem/, tokens)[1]), FIRST_PAINT.body, `the column's size (--size-scripture)${fix}`);
  // The side padding is a step on the spacing scale (SZ-12), read from
  // tokens.css.
  const pad = num(/\.scripture-main\s*\{[^}]*?padding:\s*var\(--space-\d\)\s+var\(--space-(\d)\)\s+var\(--space-\d\);/, layout);
  const side = Number(num(new RegExp(String.raw`--space-${pad[1]}:\s*(\d+)px;`), tokens)[1]);
  assert.equal(2 * side, FIRST_PAINT.pad, `.scripture-main's side padding${fix}`);

  // The column a chapter opens at (openingColumn): Featherboa's three
  // columns, the text's held to 45 to 75 characters, placed by
  // ScriptureLayout.astro's rule, which the preview no longer leaves out on
  // a chapter.
  assert.equal(FIRST_PAINT.char, CHAR);
  assert.equal(FIRST_PAINT.lines, LINE_CHARS);
  for (const [name, key] of [["side", "--col-side"], ["text", "--col-text"], ["margin", "--col-margin"]]) {
    const re = new RegExp(String.raw`${key}:\s*(\d+)px;`);
    assert.equal(Number(num(re, tokens)[1]), FIRST_PAINT.col[name], `${key}${fix}`);
  }
  const lines = num(/--reading-width:\s*clamp\(calc\((\d+) \* var\(--char\)\), var\(--col-text\), calc\((\d+) \* var\(--char\)\)\);/);
  assert.deepEqual({ min: Number(lines[1]), max: Number(lines[2]) }, FIRST_PAINT.lines, `--reading-width's 45 to 75${fix}`);
  const half = FIRST_PAINT.pad / 2;
  // From a computer's window (SZ-20) the margin keeps its 320; below it the
  // base rule centers the column, as openingColumn does.
  const place = num(/@media screen and \(min-width: (\d+)px\) \{\s*:global\(html:not\(\[data-desk\]\)\) \.scripture-layout--scripture \.scripture-main,\s*:global\(html\[data-desk\]:not\(\[data-desk-expanded\]\[data-desk-widths\]\)\) \.scripture-layout--scripture \.scripture-main\s*\{\s*margin-left:([^;]*);/, layout);
  assert.equal(Number(place[1]), FIRST_PAINT.computer, `ScriptureLayout.astro's computer window${fix} (FIRST_PAINT.computer)`);
  assert.equal(
    place[2].replace(/\s+/g, " ").trim(),
    `max( ${FIRST_PAINT.keepLeft}px, min( calc((100% - var(--reading-width)) / 2 - (var(--col-margin) - var(--col-side)) / 2 - ${half}px), calc(100% - var(--col-margin) - var(--reading-width) - ${half}px) ) )`,
    `ScriptureLayout.astro's three columns${fix} (openingColumn)`,
  );
  num(/\.scripture-main\s*\{\s*margin:\s*0 auto;/, layout);
  // /read's empty box, where a chapter's column would be, for its Search
  // (header.css; Q289): the same rule.
  const header = readFileSync(new URL("../src/styles/header.css", import.meta.url), "utf8");
  const box = num(/\.place-line__column \{([^}]*)\}/, header)[1];
  assert.match(box, /max-width: calc\(var\(--reading-width\) \+ 32px\);/);
  assert.match(box, /margin-inline: auto;\s*padding-inline: var\(--space-4\);\s*font-size: calc\(var\(--size-scripture\) \* var\(--reading-scale, 1\)\);/);
  const boxed = num(/@media screen and \(min-width: (\d+)px\) \{\s*\.place-line__column \{\s*left:([^;]*);/, header);
  assert.equal(Number(boxed[1]), FIRST_PAINT.computer);
  assert.equal(boxed[2].replace(/\s+/g, " ").trim(), place[2].replace(/\s+/g, " ").trim(), "header.css's .place-line__column, as ScriptureLayout.astro places a chapter");

  // With the preview on, every page keeps that column (a chapter, an intro,
  // an article, the glossary, Home), and so do Study's LIT tabs, at the
  // chapter's own size (Phase 9b2: the desk's 52 measure is gone); only the
  // reader's kept widths change a chapter's.
  assert.doesNotMatch(css, /--reading-measure/, "no page takes a measure of the desk's own");
  const deskCss = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(deskCss, /--reading-measure/, "nor does a LIT tab");
  num(/\.desk-lit__text\s*\{\s*font-size:\s*calc\(var\(--size-scripture\) \* var\(--reading-scale, 1\)\);\s*max-width:\s*var\(--reading-width\);/, deskCss);
  num(/html\[data-desk\]\[data-desk-expanded\]\[data-desk-widths\]:has\(\.scripture-layout--scripture \.scripture-main\)\s*\{\s*--reading-width:\s*calc\(var\(--desk-measure\) \* var\(--ch\)\);/);
});

test("firstPaint needs the face's char: a missing or bad one throws, rather than drawing the default face's", () => {
  const ch = FIRST_PAINT.ch[""] * FIRST_PAINT.body * 16;
  for (const char of [undefined, 0, -3, NaN, "9"]) {
    assert.throws(() => firstPaint({ viewport: 1400, ch, char }), /char/, String(char));
  }
  assert.throws(() => firstPaint({ viewport: 1400, ch }), /char/);
  assert.doesNotThrow(() => firstPaint({ viewport: 1400, ch, char: defaultChar }));
});
