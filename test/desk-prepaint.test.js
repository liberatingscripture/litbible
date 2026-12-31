// test/desk-prepaint.test.js
//
// The Study Desk's switch in Layout.astro's pre-paint script. It can't import,
// so it repeats src/lib/app-platform.mjs's test; this runs the script itself,
// as written in Layout.astro, against the same devices isAppPlatform is tested
// on, so the two can't drift apart. No switch gates it since Study's public
// beta (Featherboa's Phase 14): every computer gets it, and the retired
// ?desk=on and ?desk=off do nothing. It also checks that a width
// dragged in the notebook (sessionStorage) is stamped only while the notebook is
// open (minimized or expanded alike: BS-15, Featherboa's Phase 5, opening and
// minimizing move no scripture), the desk is on, and the values are in range,
// that the open notebook is always stamped expanded, and that the widths are
// applied only where the window holds them (BA30; BA25's "narrow windows aren't
// stamped expanded" is withdrawn): the script repeats src/lib/desk-margin.mjs's firstPaint. And
// that a page without the Notebook panel (a book's introduction, an article,
// the glossary; E124) gets data-desk alone, whatever the reader kept. And that
// a chapter opening with the notebook open is stamped with the move left
// its first placement will make, and its column's center, so it paints once,
// in place (E137), and nothing else is. Since Featherboa's Phase 5 that
// placement starts from the column the chapter has without the desk,
// Featherboa's three columns (openingColumn), which the script works out
// from the face's --char and the text size.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { APP_PLATFORM_UA, isAppPlatform } from "../src/lib/app-platform.mjs";
import { isAppPlatform as gateIsAppPlatform } from "../src/scripts/announcement-gate.js";
import {
  EDGE, FIRST_PAINT, GAP, KEEP_LEFT, MIN_WIDTH, MOVE_PROP, firstPaint, giveWay, measureChars, measureRange, openingColumn,
  placeInMargin,
} from "../src/lib/desk-margin.mjs";
import { READING_SURFACES, hasPanel } from "../src/scripts/desk-frame.js";
import { LOCAL_HOSTS, OPEN_HOSTS, PREVIEW_HOST, SWITCH_KEY, SWITCH_PARAM, SWITCH_VALUES } from "../src/lib/desk-account-words.mjs";

const layout = readFileSync(new URL("../src/layouts/Layout.astro", import.meta.url), "utf8");
const match = /define:vars=\{\{ appUa: APP_PLATFORM_UA\.source, appUaFlags: APP_PLATFORM_UA\.flags, deskFit, deskPanel, deskChapter \}\}>([\s\S]*?)<\/script>/.exec(layout);
// What Layout.astro hands the script.
const deskFit = { ...FIRST_PAINT, edge: EDGE, gap: GAP, minWidth: MIN_WIDTH };

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  // An Android tablet in desktop site mode (BA26): Chrome, then Firefox.
  linuxChrome: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  linuxFirefox: "Mozilla/5.0 (X11; Linux x86_64; rv:131.0) Gecko/20100101 Firefox/131.0",
  chromebook: "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
};

// `main`'s own address on Cloudflare Pages, where no notebook service takes the page and no
// switch is kept: accounts are closed there, so what the script stamps is the desk's alone. The
// account tests name their hosts.
const CLOSED = "https://litbible.pages.dev";
// A branch's preview, where ?account=preview alone is kept, for the account pages' look.
const PREVIEW = `https://claude-featherboa-build${PREVIEW_HOST}`;
// A page served from this computer, where the old account switch stays for development.
const LOCAL = "http://localhost:4321";

/**
 * Run the script with a fake page; returns what it left behind. `session` is the
 * page's sessionStorage at load (the notebook's widths from this visit), and
 * `props` is what the script set on the page's inline style. `viewport` is the
 * width the page lays out in, `scrollbar` the classic scrollbar the window
 * reserves beside it, `html` what the earlier pre-paint scripts stamped (the
 * reader's font and text size) and `rootPx` the browser's root font size.
 * `surface` is the page's deskSurface, from which Layout.astro works out what
 * it hands the script: `deskPanel` (hasPanel) and `deskChapter` (the first
 * reading surface, whose column firstPaint knows). The default is a Chapter
 * View chapter.
 */
function run({
  href = `${CLOSED}/romans-8/`, ua = UA.windows, touch = 0, uaData = undefined, stored = {}, session = {},
  viewport = 1440, scrollbar = 15, html = {}, rootPx = 16, surface = "chapter",
  deskPanel = hasPanel(surface), deskChapter = deskPanel && surface === READING_SURFACES[0].kind,
} = {}) {
  const attrs = { ...html };
  const props = {};
  const store = new Map(Object.entries(stored));
  const sessionStore = new Map(Object.entries(session));
  const replaced = [];
  const asked = [];
  const page = {
    document: {
      documentElement: {
        setAttribute: (k, v) => { attrs[k] = v; },
        getAttribute: (k) => (k in attrs ? attrs[k] : null),
        style: { setProperty: (k, v) => { props[k] = v; } },
        appendChild: () => {},
        removeChild: () => {},
      },
      // The throwaway element the script measures the scrollbar on.
      createElement: () => ({ style: {}, offsetWidth: 99, clientWidth: 99 - scrollbar }),
    },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    sessionStorage: {
      getItem: (k) => (sessionStore.has(k) ? sessionStore.get(k) : null),
    },
    location: { href },
    history: { state: null, replaceState: (_s, _t, url) => replaced.push(url) },
    navigator: { userAgent: ua, maxTouchPoints: touch, userAgentData: uaData },
    innerWidth: viewport + scrollbar,
    // A width media query, read as a browser reads it: against the window,
    // its scrollbar included. What the script asks is kept in `asked`.
    matchMedia: (query) => {
      asked.push(query);
      const min = /^\(min-width:\s*([\d.]+)px\)$/.exec(query);
      return { matches: Boolean(min) && viewport + scrollbar >= Number(min[1]) };
    },
    getComputedStyle: () => ({ fontSize: `${rootPx}px` }),
    deskFit,
    deskPanel,
    deskChapter,
  };
  const fn = new Function("appUa", "appUaFlags", ...Object.keys(page), match[1]);
  fn(APP_PLATFORM_UA.source, APP_PLATFORM_UA.flags, ...Object.values(page));
  for (const k of Object.keys(html)) delete attrs[k];
  return { attrs, stored: Object.fromEntries(store), replaced, props, asked };
}

test("the script is in Layout.astro where this test expects it", () => {
  assert.ok(match, "the desk's pre-paint script wasn't found; update this test with it");
});

test("announcement-gate.js still hands out the one isAppPlatform", () => {
  assert.equal(gateIsAppPlatform, isAppPlatform);
});

test("the desk is on exactly where isAppPlatform says it's a computer, with nothing stored (Phase 14)", () => {
  const devices = [
    [UA.windows, 10],
    [UA.mac, 0],
    [UA.mac, 5], // iPadOS
    [UA.iphone, 5],
    [UA.android, 5],
    [UA.linuxChrome, 5], // an Android tablet in desktop site mode (BA26)
    [UA.linuxFirefox, 5],
    [UA.linuxChrome, 0], // a Linux computer
    [UA.chromebook, 10], // a touch Chromebook is a computer
    [UA.linuxChrome, 0, { mobile: true }],
    [UA.windows, 0, { mobile: false }],
  ];
  for (const [ua, touch, uaData] of devices) {
    const { attrs } = run({ ua, touch, uaData });
    const computer = !isAppPlatform({ userAgent: ua, maxTouchPoints: touch, userAgentData: uaData });
    assert.equal(attrs["data-desk"] === "on", computer, `${ua} ${touch}`);
  }
});

test("an Android tablet in desktop site mode doesn't get the desk (BA26)", () => {
  assert.deepEqual(run({ ua: UA.linuxChrome, touch: 5 }).attrs, {});
  assert.deepEqual(run({ ua: UA.linuxFirefox, touch: 5 }).attrs, {});
  assert.deepEqual(run({ ua: UA.linuxChrome, uaData: { mobile: true } }).attrs, {});
  assert.equal(run({ ua: UA.linuxChrome }).attrs["data-desk"], "on");
  assert.equal(run({ ua: UA.chromebook, touch: 10 }).attrs["data-desk"], "on");
});

// Study's public beta (Featherboa's Phase 14): the preview switch retired, so
// the script reads no flag and no ?desk=, and a phone or tablet stays without
// the desk whatever an old preview left in its storage.
test("no switch: a computer gets the desk with nothing stored, a phone never, and the old flag counts for nothing", () => {
  assert.equal(run().attrs["data-desk"], "on");
  assert.deepEqual(run({ ua: UA.iphone, touch: 5 }).attrs, {});
  assert.deepEqual(run({ ua: UA.iphone, touch: 5, stored: { "lit-desk-preview": "on" } }).attrs, {});
  assert.deepEqual(run({ ua: UA.mac, touch: 5, stored: { "lit-desk-preview": "on", "lit-desk-panel": "open" } }).attrs, {});
  assert.equal(/lit-desk-preview|searchParams\.get\('desk'\)/.test(match[1]), false, "the switch is gone from the script");
});

// Accounts (the plan's step 4h) are open wherever a notebook service accepts the page (BVJ,
// 2026-12-18, the private beta's decision 2): litbible.net and the beta address, and on this
// computer's pages by the old switch ("?account=, on this computer's pages," below). The stamp
// is on every device, since /delete-account/ shows its box on a phone too; the header's way in
// also needs the desk's.
test("accounts are stamped open before paint on litbible.net and the beta address, on every device, and nowhere else", () => {
  assert.deepEqual([...OPEN_HOSTS], ["litbible.net", "beta2027.litbible.net"]);
  for (const host of OPEN_HOSTS) {
    assert.deepEqual(run({ surface: "home", href: `https://${host}/` }).attrs, { "data-account": "open", "data-desk": "on" }, host);
    assert.deepEqual(run({ href: `https://${host}/romans-8/`, ua: UA.iphone, touch: 5 }).attrs, { "data-account": "open" }, `${host}, a phone`);
    assert.deepEqual(run({ href: `https://${host}/romans-8/` }).attrs, { "data-account": "open", ...PANES }, `${host}, beside the panes on a chapter`);
  }
  assert.equal("data-account" in run().attrs, false, "main's own pages.dev address");
  for (const href of ["https://www.litbible.net/", "https://beta.litbible.net/", "https://litbible.net.example.com/", `${LOCAL}/`, `${PREVIEW}/`, "https://xlitbible.pages.dev/"]) {
    assert.equal("data-account" in run({ surface: "home", href }).attrs, false, href);
  }
  assert.equal("data-account" in run({ stored: { [SWITCH_KEY]: "preview" } }).attrs, false, "the old switch opens nothing on main's pages.dev address");
  assert.equal("data-account" in run({ href: "https://xlitbible.pages.dev/", stored: { [SWITCH_KEY]: "preview" } }).attrs, false, "nor on an address that only looks like a preview's");
});

// The header's account button is narrower than "Sign in," and which of the two a browser gets
// is read from its notebook after the page has painted. The entry's script keeps a note of what
// it showed (lit-desk-account-last), and this script stamps it, so the row holds the right room
// from first paint and nothing in it moves (E231).
test("what the header showed last is stamped where accounts are open, and never elsewhere", () => {
  const open = "https://litbible.net/romans-8/";
  assert.deepEqual(run({ href: open, stored: { "lit-desk-account-last": "in" } }).attrs["data-account-last"], "in");
  assert.equal("data-account-last" in run({ href: open }).attrs, false, "no note: “Sign in”'s room");
  assert.equal("data-account-last" in run({ href: open, stored: { "lit-desk-account-last": "out" } }).attrs, false, "only the one value the entry writes");
  assert.equal("data-account-last" in run({ stored: { "lit-desk-account-last": "in" } }).attrs, false, "accounts are closed here: no entry to hold room for");
  assert.equal("data-account-last" in run({ href: `${LOCAL}/romans-8/?account=off`, stored: { [SWITCH_KEY]: "preview", "lit-desk-account-last": "in" } }).attrs, false);
});

// Site 2.0's restyle stamp (E132) went with Site 2.0 (SITE-FEATHERBOA-BUILD.md,
// Phase 0): the script stamps nothing on a phone, and data-restyle on nothing.
test("nothing stamps data-restyle, on any device", () => {
  for (const [ua, touch] of [[UA.windows, 0], [UA.mac, 5], [UA.iphone, 5], [UA.android, 5], [UA.linuxChrome, 5]]) {
    assert.equal("data-restyle" in run({ ua, touch }).attrs, false, `${ua} ${touch}`);
  }
  assert.deepEqual(run({ href: `${CLOSED}/romans-8/?desk=on`, ua: UA.iphone, touch: 5 }).attrs, {});
});

// The Read page's three panes (BVJ, 2026-11-29): the Notebook is the right
// pane, "with no option to close or minimize it," so a chapter's page opens
// with it whatever the reader kept before: the start setting and the keys it
// read (lit-desk-panel, lit-desk-min, lit-desk-start) retired with it.
const PANES = { "data-desk": "on", "data-desk-panel": "open", "data-desk-expanded": "", "data-desk-panes": "" };

test("the Notebook is stamped open before paint on every chapter, as the right pane, whatever was kept (BVJ, 2026-11-29)", () => {
  const kept = [
    {},
    { "lit-desk-panel": "open" },
    { "lit-desk-panel": "closed" },
    { "lit-desk-min": "0" },
    { "lit-desk-min": "1" },
    { "lit-desk-start": "closed" },
    { "lit-desk-start": "min" },
    { "lit-desk-start": "open" },
    { "lit-desk-start": "left", "lit-desk-panel": "closed" },
    { "lit-desk-show": "off", "lit-desk-start": "closed" },
  ];
  for (const k of kept) {
    const r = run({ stored: k });
    assert.deepEqual(r.attrs, PANES, JSON.stringify(k));
    // The script reads them no more, and leaves the removing to the desk.
    assert.deepEqual(r.stored, k, JSON.stringify(k));
  }
  assert.equal(/lit-desk-(?:panel|min|start)'/.test(match[1]), false, "no start key is read");
  const phone = run({ ua: UA.iphone, touch: 5, stored: { "lit-desk-panel": "open" } });
  assert.deepEqual(phone.attrs, {});
});

// E124 (BVJ, 2026-11-12): book introductions, articles and the glossary have no
// Notebook panel in version 1, so nothing of the panel is stamped there: no
// open panel, no expanded one, no dragged widths.
test("a page without the Notebook panel gets data-desk alone, whatever the reader kept (E124)", () => {
  const states = [
    {},
    { "lit-desk-panel": "open" },
    { "lit-desk-min": "0" },
    { "lit-desk-start": "open" },
    { "lit-desk-start": "min" },
    { "lit-desk-show": "off" },
    { "lit-desk-panel": "closed" },
  ];
  const session = { "lit-desk-measure": "50", "lit-desk-width": "360" };
  for (const kind of ["intro", "article", "glossary"]) {
    assert.equal(hasPanel(kind), false, kind);
    // In a window where a chapter's column would be moved, too (E137).
    for (const viewport of [1440, 1009]) {
      for (const kept of states) {
        const r = run({ surface: kind, viewport, stored: kept, session });
        assert.deepEqual(r.attrs, { "data-desk": "on" }, `${kind} ${viewport} ${JSON.stringify(kept)}`);
        assert.deepEqual(r.props, {}, `${kind} ${viewport} ${JSON.stringify(kept)}`);
      }
    }
    // An old preview link there changes nothing: no flag stored, the address
    // left as it is, and the reader's panel keys as they were.
    const old = run({ surface: kind, href: `${CLOSED}/glossary/?desk=on`, stored: { "lit-desk-min": "0" } });
    assert.deepEqual(old.attrs, { "data-desk": "on" });
    assert.deepEqual(old.stored, { "lit-desk-min": "0" });
    assert.deepEqual(old.replaced, []);
  }
  // The same reader on a chapter gets the panes. Read View, which had the
  // panel too, retired in Featherboa's Phase 4.
  assert.equal(hasPanel("read"), false);
  for (const kind of ["chapter"]) {
    const r = run({ surface: kind, stored: { "lit-desk-min": "0" } });
    assert.deepEqual(r.attrs, PANES, kind);
  }
});

// The script can't import, so Layout.astro works deskPanel out at build from
// what each page says it is. A page that stopped saying so would lose its stamps
// silently (a chapter opening expanded would reflow), so each one is read here.
test("Layout hands the script hasPanel of the page's deskSurface, and each reading page names its own", () => {
  assert.match(layout, /const deskPanel = hasPanel\(deskSurface\);/);
  // And whether it is the page whose column firstPaint knows (E137): Chapter
  // View, the first reading surface, as margin.js tells it.
  assert.match(layout, /const deskChapter = deskPanel && deskSurface === READING_SURFACES\[0\]\.kind;/);
  assert.equal(READING_SURFACES[0].kind, "chapter");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  assert.match(read("../src/layouts/ScriptureLayout.astro"), /const deskSurface = pagefindType === "scripture" \? "chapter" : pagefindType === "intro" \? "intro" : undefined;/);
  assert.match(read("../src/layouts/ScriptureLayout.astro"), /<Layout [^>]*deskSurface=\{deskSurface\}/);
  assert.match(read("../src/pages/articles/[...slug].astro"), /\bdeskSurface="article"/);
  assert.match(read("../src/pages/glossary.astro"), /\bdeskSurface="glossary"/);
});

test("a width dragged in the notebook is stamped before paint, with its measure", () => {
  const r = run({
    session: { "lit-desk-measure": "50", "lit-desk-width": "360" },
  });
  assert.deepEqual(r.attrs, { ...PANES, "data-desk-widths": "" });
  assert.equal(r.props["--desk-measure"], "50");
  assert.equal(r.props["--desk-width"], "360px");
  // The widths place the column without a move (global.css's margin-right).
  assert.equal(MOVE_PROP in r.props, false);
});

test("a dragged width is applied whatever start was kept, since the Notebook always opens (BVJ, 2026-11-29)", () => {
  const session = { "lit-desk-measure": "50", "lit-desk-width": "360" };
  const r = run({ session });
  for (const k of [{ "lit-desk-panel": "closed" }, { "lit-desk-start": "closed" }, { "lit-desk-min": "1" }]) {
    const other = run({ stored: k, session });
    assert.deepEqual(other.attrs, r.attrs, JSON.stringify(k));
    assert.deepEqual(other.props, r.props, JSON.stringify(k));
  }
});

test("a dragged width under MIN_WIDTH, or not a number, sets nothing", () => {
  const stored = { "lit-desk-panel": "open", "lit-desk-min": "0" };
  const cases = [
    { "lit-desk-measure": "50", "lit-desk-width": "200" },
    { "lit-desk-measure": "wide", "lit-desk-width": "360" },
    { "lit-desk-measure": "50", "lit-desk-width": "tall" },
    { "lit-desk-measure": "Infinity", "lit-desk-width": "360" },
    { "lit-desk-measure": "50", "lit-desk-width": "Infinity" },
  ];
  for (const session of cases) {
    const r = run({ stored, session });
    assert.deepEqual(r.attrs, PANES, JSON.stringify(session));
    assert.deepEqual(r.props, {}, JSON.stringify(session));
  }
});

// SZ-17: the text drags only within 45 to 75 of the face's characters, so a
// measure kept in one face can be outside another's range once the reader
// changes the face. widths.js holds it to the range (placeWithWidths), and so
// does the script, or the page would paint one column and then draw another.
test("a measure outside the face's range is held to it, as widths.js holds it", () => {
  const stored = { "lit-desk-panel": "open", "lit-desk-min": "0" };
  for (const [font, kept, held] of [["", 30, 37.8], ["", 80, 62.8], ["atkinson", 60, 51.3], ["dyslexic", 40, 66.3]]) {
    const html = font ? { "data-font": font } : {};
    const session = { "lit-desk-measure": String(kept), "lit-desk-width": "360" };
    const r = run({ stored, session, html, viewport: 1800 });
    const at = JSON.stringify({ font, kept });
    assert.equal(r.props["--desk-measure"], String(held), at);
    assert.equal(r.attrs["data-desk-widths"], "", at);
    const want = firstPaint({
      viewport: 1800, ch: chPx({ font }), char: charPx({ font }), kept: { measure: kept, width: 360 }, range: measureRange(font),
    });
    assert.deepEqual(r.props, stamps(want), at);
  }
});

test("without the desk (a phone or tablet), a dragged width is not applied even with the notebook open", () => {
  const r = run({
    ua: UA.iphone,
    touch: 5,
    stored: { "lit-desk-panel": "open" },
    session: { "lit-desk-measure": "50", "lit-desk-width": "360" },
  });
  assert.deepEqual(r.attrs, {});
  assert.deepEqual(r.props, {});
});

// The preview's links retired with the switch (Phase 14): an old ?desk=on or
// ?desk=off is an unknown parameter now, so it is left in the address, stores
// nothing, and clears nothing, and the device alone says whether the desk is on.
test("an old ?desk=on or ?desk=off does nothing, address and storage both", () => {
  const on = run({ href: `${CLOSED}/romans-8/?desk=on&x=1#v3` });
  assert.deepEqual(on.stored, {});
  assert.deepEqual(on.attrs, PANES);
  assert.deepEqual(on.replaced, []);

  const kept = { "lit-desk-preview": "on", "lit-desk-panel": "open" };
  const off = run({ href: `${CLOSED}/?desk=off`, stored: kept });
  assert.deepEqual(off.stored, kept, "nothing is cleared");
  assert.equal(off.attrs["data-desk"], "on", "a computer keeps the desk");
  assert.deepEqual(off.replaced, []);

  assert.deepEqual(run({ href: `${CLOSED}/?desk=on`, ua: UA.iphone, touch: 5 }).attrs, {}, "nor does it give a phone the desk");
});

/* ── ?account=, on this computer's pages ──────────────────────────────── */

// The old switch stays for development on a page served from this computer, where it points
// the account pages at the preview's service or at `wrangler dev`. The script reads it on every
// page (it was read only on the account pages at first, so on the home page it stayed in the
// address and opened nothing; BVJ, 2026-11-25).
test("?account=preview on any page served from this computer opens accounts and leaves the address", () => {
  const home = run({ surface: "home", href: `${LOCAL}/?account=preview` });
  assert.equal(home.stored[SWITCH_KEY], "preview");
  assert.deepEqual(home.attrs, { "data-account": "open", "data-desk": "on" }, "so the header's “Sign in” is in the row from first paint");
  assert.deepEqual(home.replaced, ["/"]);

  // A chapter, keeping the rest of the address.
  const chapter = run({ href: `${LOCAL}/romans-8/?account=preview&x=1#v3` });
  assert.equal(chapter.stored[SWITCH_KEY], "preview");
  assert.deepEqual(chapter.attrs, { "data-account": "open", ...PANES });
  assert.deepEqual(chapter.replaced, ["/romans-8/?x=1#v3"]);

  // A phone: accounts open there too (its basics), with no desk.
  const phone = run({ href: `${LOCAL}/about/?account=preview`, ua: UA.iphone, touch: 5 });
  assert.equal(phone.stored[SWITCH_KEY], "preview");
  assert.deepEqual(phone.attrs, { "data-account": "open" });
  assert.deepEqual(phone.replaced, ["/about/"]);
});

test("the script stores the switch under the words module's key, for each of its values, on each of this computer's hosts", () => {
  for (const host of LOCAL_HOSTS) {
    for (const value of SWITCH_VALUES) {
      const r = run({ surface: "home", href: `http://${host}:4321/?${SWITCH_PARAM}=${value}` });
      assert.deepEqual(r.stored, { [SWITCH_KEY]: value }, `${host} ${value}`);
      assert.deepEqual(r.attrs, { "data-account": "open", "data-desk": "on" }, `${host} ${value}`);
      assert.deepEqual(r.replaced, ["/"], `${host} ${value}`);
    }
  }
});

test("?account=off closes accounts again on this computer", () => {
  const r = run({ href: `${LOCAL}/glossary/?account=off`, surface: "glossary", stored: { [SWITCH_KEY]: "preview" } });
  assert.equal(SWITCH_KEY in r.stored, false);
  assert.equal("data-account" in r.attrs, false);
  assert.equal(r.attrs["data-desk"], "on", "Study stays on: it has no switch");
  assert.deepEqual(r.replaced, ["/glossary/"]);
});

test("?account= beside an old ?desk= is read, and only it leaves the address", () => {
  const r = run({ surface: "home", href: `${LOCAL}/?desk=on&account=preview&x=1` });
  assert.deepEqual(r.stored, { [SWITCH_KEY]: "preview" });
  assert.deepEqual(r.attrs, { "data-account": "open", "data-desk": "on" });
  assert.deepEqual(r.replaced, ["/?desk=on&x=1"]);

  const off = run({ surface: "home", href: `${LOCAL}/?account=off&desk=off`, stored: { [SWITCH_KEY]: "local" } });
  assert.deepEqual(off.stored, {});
  assert.deepEqual(off.attrs, { "data-desk": "on" });
  assert.deepEqual(off.replaced, ["/?desk=off"]);
});

test("an ?account= value the switch doesn't know is left alone on this computer, address and storage both", () => {
  const r = run({ surface: "home", href: `${LOCAL}/?account=yes`, stored: { [SWITCH_KEY]: "preview" } });
  assert.deepEqual(r.stored, { [SWITCH_KEY]: "preview" });
  assert.deepEqual(r.replaced, []);
  assert.deepEqual(r.attrs, { "data-account": "open", "data-desk": "on" }, "what was stored before still stands");

  const none = run({ href: `${LOCAL}/?account=` });
  assert.deepEqual(none.stored, {});
  assert.deepEqual(none.replaced, []);
});

// Off this computer the switch is gone (the private beta's decision 2): an old link that
// carries it is tidied, its key is removed (/privacy names it as an older note), and the host
// alone says whether accounts are open.
test("off this computer an old ?account= only leaves the address, and the old key is removed", () => {
  const beta = run({ surface: "home", href: "https://beta2027.litbible.net/?account=preview&x=1", stored: { [SWITCH_KEY]: "local" } });
  assert.deepEqual(beta.stored, {});
  assert.deepEqual(beta.attrs, { "data-account": "open", "data-desk": "on" });
  assert.deepEqual(beta.replaced, ["/?x=1"]);

  const off = run({ surface: "home", href: "https://litbible.net/?account=off" });
  assert.deepEqual(off.attrs, { "data-account": "open", "data-desk": "on" }, "there is no switch here to close");
  assert.deepEqual(off.replaced, ["/"]);

  const closed = run({ surface: "home", href: `${CLOSED}/?account=preview`, stored: { [SWITCH_KEY]: "preview" } });
  assert.deepEqual(closed.stored, {});
  assert.deepEqual(closed.attrs, { "data-desk": "on" }, "nor does it open them on main's pages.dev address");
  assert.deepEqual(closed.replaced, ["/"]);

  assert.deepEqual(run({ surface: "home", href: "https://litbible.net/about/", stored: { [SWITCH_KEY]: "preview", other: "1" } }).stored, { other: "1" }, "with no parameter too");
});

// A branch's preview shows the account pages' look (BVJ, 2026-12-18): ?account=preview alone is
// kept there, and opens the pages, which sign in nowhere (account/page.js's lookFetch).
test("a branch's preview keeps ?account=preview alone, which opens accounts for their look", () => {
  const on = run({ surface: "home", href: `${PREVIEW}/?account=preview&x=1` });
  assert.deepEqual(on.stored, { [SWITCH_KEY]: "preview" });
  assert.deepEqual(on.attrs, { "data-account": "open", "data-desk": "on" });
  assert.deepEqual(on.replaced, ["/?x=1"]);
  assert.deepEqual(run({ href: `https://9c3e97d1${PREVIEW_HOST}/romans-8/`, stored: { [SWITCH_KEY]: "preview" } }).attrs["data-account"], "open", "one build's own address too, from what was kept");

  const local = run({ surface: "home", href: `${PREVIEW}/?account=local` });
  assert.deepEqual(local.stored, {}, "wrangler dev is this computer's alone");
  assert.deepEqual(local.attrs, { "data-desk": "on" });
  assert.deepEqual(local.replaced, ["/"]);

  const old = run({ surface: "home", href: `${PREVIEW}/`, stored: { [SWITCH_KEY]: "local" } });
  assert.deepEqual(old.stored, {}, "a kept value the preview doesn't take is removed");
  assert.deepEqual(old.attrs, { "data-desk": "on" });

  const off = run({ surface: "home", href: `${PREVIEW}/?account=off`, stored: { [SWITCH_KEY]: "preview" } });
  assert.deepEqual(off.stored, {});
  assert.deepEqual(off.attrs, { "data-desk": "on" });
  assert.deepEqual(off.replaced, ["/"]);
});

/* ── Only where the window holds it (BA25, BA30) ─────────────────────── */

/** px per measure unit (one --ch) on a chapter, as the script works it out. */
function chPx({ font = "", size = "", rootPx = 16 } = {}) {
  return FIRST_PAINT.ch[font] * FIRST_PAINT.scale[size] * FIRST_PAINT.body * rootPx;
}

/** px per character (one --char) on a chapter, the same way. */
function charPx({ font = "", size = "", rootPx = 16 } = {}) {
  return FIRST_PAINT.char[font] * FIRST_PAINT.scale[size] * FIRST_PAINT.body * rootPx;
}

/**
 * What the script puts on <html>'s inline style for a Chapter View chapter,
 * from firstPaint's answer: the widths, the column's move left as a whole
 * translate (MOVE_PROP), and the column's center wherever it isn't the
 * window's.
 */
function stamps(want) {
  const props = {};
  if (want.widths) {
    props["--desk-measure"] = String(want.widths.measure);
    props["--desk-width"] = `${want.widths.width}px`;
  }
  if (want.shift) props[MOVE_PROP] = `${-want.shift}px 0`;
  if (want.center !== null) props["--desk-bar-center"] = `${want.center}px`;
  return props;
}

test("in a window too narrow for the panes, the notebook is still stamped expanded, unmoved, and floats (BS-15, once BA25)", () => {
  // 280 + 16 + 24 + 70 + 660 + 32 = 1082 at the default font and size: the
  // notebook, its edge and gap, the left pane folded to its icons (KEEP_LEFT;
  // the three panes, BVJ 2026-11-29), and the column, centered there
  // (openingColumn). Where it floats it is stamped expanded all the same,
  // with no move and no panes: the folded tab and its few pixels come with
  // the first placement.
  const narrowRun = run({ viewport: 1081 });
  assert.deepEqual(narrowRun.attrs, { "data-desk": "on", "data-desk-panel": "open", "data-desk-expanded": "" });
  assert.deepEqual(narrowRun.props, {});
  assert.deepEqual(run({ viewport: 1082 }).attrs, PANES);
  assert.ok(MOVE_PROP in run({ viewport: 1082 }).props, "from 1082px the panes hold, with the column moved");
  // What counts is the width less the scrollbar, which the script measures.
  assert.equal(MOVE_PROP in run({ viewport: 1081, scrollbar: 0 }).props, false);
  assert.equal(MOVE_PROP in run({ viewport: 1082, scrollbar: 0 }).props, true);
  assert.equal("data-desk-expanded" in run({ viewport: 1081, scrollbar: 0 }).attrs, true);
  // A column wider than 660 gives way toward 660 first (Q146), so it floats
  // under the same page: OpenDyslexic's 45 characters are 705px at Medium,
  // and from 1082 they give way to the Notebook, stamped as widths are. (It
  // floated under a 1128px page until then.)
  const dyslexic = { "data-font": "dyslexic" };
  assert.deepEqual(run({ viewport: 1081, html: dyslexic }).attrs, { "data-desk": "on", "data-desk-panel": "open", "data-desk-expanded": "" });
  assert.deepEqual(run({ viewport: 1082, html: dyslexic }).attrs, { ...PANES, "data-desk-widths": "" });
  assert.deepEqual(run({ viewport: 1128, html: dyslexic }).attrs, PANES, "from 1128 its 45 characters fit, moved");
});

test("widths kept in a wider window are given way as widths.js gives them, or left off (BA30)", () => {
  const session = { "lit-desk-measure": "60", "lit-desk-width": "600" };
  const wide = run({ session, viewport: 1440 });
  assert.equal(wide.props["--desk-measure"], "60");
  assert.equal(wide.props["--desk-width"], "600px");
  const mid = run({ session, viewport: 1085 });
  const want = firstPaint({ viewport: 1085, ch: chPx(), char: charPx(), kept: { measure: 60, width: 600 } });
  assert.ok(want.widths.width < 600);
  assert.deepEqual(mid.props, stamps(want));
  assert.equal(mid.props["--desk-measure"], String(want.widths.measure));
  assert.equal(mid.props["--desk-width"], `${want.widths.width}px`);
  assert.equal(mid.attrs["data-desk-widths"], "");
  // Too narrow for even the narrowest widths: none, and the column the
  // chapter opens at floats, still stamped expanded (BS-15) but unmoved.
  const narrow = run({ session, viewport: 600 });
  assert.deepEqual(narrow.props, {});
  assert.deepEqual(narrow.attrs, { "data-desk": "on", "data-desk-panel": "open", "data-desk-expanded": "" });
});

test("the script decides as firstPaint does, for every font, size and window", () => {
  // Each face's range has its ends among these (SZ-17): 30.8 to 51.3 in
  // Atkinson, 37.8 to 62.8 by default, 66.3 to 110.4 in OpenDyslexic.
  const keptCases = [
    null, { measure: 48, width: 300 }, { measure: 60, width: 440 }, { measure: 72, width: 600 }, { measure: 36, width: 280 },
    { measure: 110, width: 320 },
  ];
  for (const font of Object.keys(FIRST_PAINT.ch)) {
    for (const size of Object.keys(FIRST_PAINT.scale)) {
      for (const rootPx of [16, 20]) {
        const html = { ...(font ? { "data-font": font } : {}), ...(size ? { "data-size": size } : {}) };
        const ch = chPx({ font, size, rootPx });
        const char = charPx({ font, size, rootPx });
        const range = measureRange(font);
        for (const kept of keptCases) {
          const session = kept ? { "lit-desk-measure": String(kept.measure), "lit-desk-width": String(kept.width) } : {};
          for (let viewport = 600; viewport <= 1800; viewport += 7) {
            const r = run({ session, viewport, html, rootPx });
            // The window, as the media query reads it: the page and run()'s 15px scrollbar.
            const want = firstPaint({ viewport, windowWidth: viewport + 15, ch, char, kept, range });
            const at = JSON.stringify({ font, size, rootPx, kept, viewport });
            assert.equal("data-desk-expanded" in r.attrs, want.expanded, at);
            assert.equal("data-desk-panes" in r.attrs, want.panes, at);
            assert.equal("data-desk-widths" in r.attrs, Boolean(want.widths), at);
            assert.deepEqual(r.props, stamps(want), at);
          }
        }
      }
    }
  }
});

// SZ-20: from an 1100px window a chapter's column keeps the 320 margin, and
// the stylesheet decides that by its media query, which counts the window's
// scrollbar. The script asks the same query, so the two can't part at a
// fractional zoom, and firstPaint is handed the same window.
test("SZ-20: the script asks the stylesheet's media query, so the window's scrollbar counts as it does there", () => {
  assert.deepEqual(run({ viewport: 1085 }).asked, [`(min-width:${FIRST_PAINT.computer}px)`]);
  // A 1090px page is a computer's in a 1105px window, its margin kept whole
  // and the column moved 16px; with no scrollbar it is a tablet's, centered,
  // and the column moves as far as the panel needs.
  for (const [scrollbar, move] of [[15, 16], [0, 121]]) {
    const r = run({ viewport: 1090, scrollbar });
    const want = firstPaint({ viewport: 1090, windowWidth: 1090 + scrollbar, ch: chPx(), char: charPx() });
    assert.equal(want.shift, move, String(scrollbar));
    assert.deepEqual(r.props, stamps(want), String(scrollbar));
  }
  // Nothing is asked where no column is placed: no desk (a phone), or kept widths.
  assert.deepEqual(run({ ua: UA.iphone, touch: 5, stored: { "lit-desk-min": "0" }, viewport: 1085 }).asked, []);
  assert.deepEqual(run({ session: { "lit-desk-measure": "50", "lit-desk-width": "360" }, viewport: 1440 }).asked, []);
});

/* ── Painted once, in place (E137) ───────────────────────────────────── */

// BVJ, 2026-11-17, clicking from chapter to chapter with the Notebook open in
// a window about 1120px wide: the page loaded "without the notebook and then a
// second later adds the notebook," the text shifting back and forth. The
// column's move left came only with the desk's code. Now the script stamps it.

const FONTS = { "Source Sans 3": "", "Atkinson Hyperlegible": "atkinson", OpenDyslexic: "dyslexic" };
const SIZES = { Medium: "", "Extra large": "xl" };
// An 1100px, a 1280px and a 1440px window, each less a 15px scrollbar.
const WINDOWS = [1100, 1280, 1440];

/**
 * The column a chapter opens at, as the page would be measured before the
 * desk's code moves anything: Featherboa's three columns, the text at 660px
 * held to 45 to 75 of the face's characters, the margin kept whole from an
 * 1100px window (openingColumn, which Layout.astro's script and
 * ScriptureLayout.astro's rule both work out). The window is the page and
 * run()'s 15px scrollbar unless given.
 */
function opening({ viewport, windowWidth = viewport + 15, font = "", size = "", rootPx = 16 }) {
  return openingColumn({ viewport, windowWidth, char: charPx({ font, size, rootPx }) });
}

test("E137: the move left is stamped before paint exactly as placeInMargin will make it", () => {
  // The moves a reader gets, by window, at the default root size. Source Sans 3
  // and Atkinson open at 660px at both sizes, so they move alike: at 1100 the
  // column keeps the whole 320 margin (SZ-20), which leaves the panel 264, 16
  // short of its 280. OpenDyslexic's 45 characters are wider than 660px (705px
  // at Medium, 901px at Extra large).
  const expected = {
    "Source Sans 3 Medium": [16, 0, 0],
    "Source Sans 3 Extra large": [16, 0, 0],
    "Atkinson Hyperlegible Medium": [16, 0, 0],
    "Atkinson Hyperlegible Extra large": [16, 0, 0],
    // "given": no room to move, so the column gives way toward 660 (Q146),
    // stamped as widths are; the Notebook floated and folded there until then.
    "OpenDyslexic Medium": ["given", 6, 0],
    "OpenDyslexic Extra large": ["given", "given", 16],
  };
  for (const [fontName, font] of Object.entries(FONTS)) {
    for (const [sizeName, size] of Object.entries(SIZES)) {
      const html = { ...(font ? { "data-font": font } : {}), ...(size ? { "data-size": size } : {}) };
      WINDOWS.forEach((win, i) => {
        const at = `${fontName} ${sizeName} ${win}`;
        const viewport = win - 15;
        const r = run({ viewport, scrollbar: 15, html });
        // The first placement, from the page as it would be measured: the
        // column where the three columns put it, nothing moved yet.
        const { left, right } = opening({ viewport, font, size });
        const placed = placeInMargin({ viewport, column: { left, right }, main: { left: 0 }, keepLeft: KEEP_LEFT });
        const shift = expected[`${fontName} ${sizeName}`][i];
        if (shift === "given") {
          assert.equal(placed.over, true, at);
          assert.deepEqual(r.attrs, { ...PANES, "data-desk-widths": "" }, at);
          const want = firstPaint({ viewport, windowWidth: win, ch: chPx({ font, size }), char: charPx({ font, size }) });
          assert.deepEqual(r.props, stamps(want), at);
          assert.equal(MOVE_PROP in r.props, false, at);
          return;
        }
        assert.equal(placed.over, false, at);
        assert.equal(placed.shift, shift, at);
        assert.deepEqual(r.attrs, PANES, at);
        if (shift === 0) {
          // Wide enough: nothing moves, and nothing new is stamped.
          assert.deepEqual(r.props, {}, at);
          return;
        }
        assert.deepEqual(r.props, { [MOVE_PROP]: `${-shift}px 0`, "--desk-bar-center": `${(left + right) / 2 - shift}px` }, at);
        // The move is the one the placement makes from the moved column too,
        // which is how margin.js meets it: measured moved, with `shift` given.
        const again = placeInMargin({
          viewport, column: { left: left - shift, right: right - shift }, main: { left: 0 }, shift, keepLeft: KEEP_LEFT,
        });
        assert.equal(again.shift, shift, at);
        // And the stamped center is the moved column's, as margin.js measures it.
        const center = (left - shift + (right - shift)) / 2;
        assert.ok(Math.abs(parseFloat(r.props["--desk-bar-center"]) - center) < 1e-9, at);
      });
    }
  }
});

test("E137: every font, size and window gets the move placeInMargin makes", () => {
  for (const font of Object.keys(FIRST_PAINT.ch)) {
    for (const size of Object.keys(FIRST_PAINT.scale)) {
      const html = { ...(font ? { "data-font": font } : {}), ...(size ? { "data-size": size } : {}) };
      for (let viewport = 700; viewport <= 1600; viewport += 1) {
        const r = run({ viewport, html });
        const { left, right } = opening({ viewport, font, size });
        const placed = placeInMargin({ viewport, column: { left, right }, main: { left: 0 }, keepLeft: KEEP_LEFT });
        const at = JSON.stringify({ font, size, viewport });
        assert.equal("data-desk-expanded" in r.attrs, true, at); // BS-15: even where it floats
        const stamped = MOVE_PROP in r.props ? -parseFloat(r.props[MOVE_PROP]) : 0;
        assert.equal(stamped, placed.over ? 0 : placed.shift, at);
        // Where it can't move far enough, a column wider than 660 gives way
        // instead (Q146), stamped as widths are, with their center.
        const given = placed.over && Boolean(giveWay({ viewport, ch: chPx({ font, size }), char: charPx({ font, size }) }));
        assert.equal("data-desk-widths" in r.attrs, given, at);
        assert.equal("--desk-bar-center" in r.props, stamped > 0 || given, at);
      }
    }
  }
});

test("Q146: OpenDyslexic at Extra large in a 1280px window: the column gives way, and the Notebook sits beside it", () => {
  // Its 45 characters are 901px, which leave the Notebook no room beside
  // them even moved as far as the left pane allows. Until BVJ's answer on
  // Q146 (2026-12-01) the Notebook floated over the ends of the lines there.
  const html = { "data-font": "dyslexic", "data-size": "xl" };
  const r = run({ viewport: 1265, html });
  assert.deepEqual(r.attrs, { ...PANES, "data-desk-widths": "" });
  assert.equal(r.props["--desk-width"], `${MIN_WIDTH}px`);
  assert.equal(r.props["--desk-measure"], "62");
  assert.equal(Math.round(measureChars(62, "dyslexic")), 42, "about 42 of its characters, not 45");
  // The column ends GAP before the Notebook, which ends EDGE before the
  // window's edge, and keeps the left pane on its left.
  const ch = chPx({ font: "dyslexic", size: "xl" });
  const right = 1265 - EDGE - MIN_WIDTH - GAP;
  const left = right - (62 * ch + FIRST_PAINT.pad);
  assert.ok(left >= KEEP_LEFT - 1, String(left));
  assert.ok(Math.abs(parseFloat(r.props["--desk-bar-center"]) - (left + right) / 2) < 1e-9);
  assert.equal(MOVE_PROP in r.props, false);
  // Nothing is kept: the stamp is the page's own, and storage is untouched.
  assert.deepEqual(r.stored, {});
  // The default face and Atkinson open at 660 there, and only move.
  for (const font of ["", "atkinson"]) {
    const plain = run({ viewport: 1265, html: { ...(font ? { "data-font": font } : {}), "data-size": "xl" } });
    assert.equal("data-desk-widths" in plain.attrs, false, font);
  }
});

test("Featherboa's Phase 5: where the margin holds the notebook, opening it moves nothing", () => {
  // From a 1232px page at the default face and size the margin (336px there,
  // the three columns centered), less the column's padding, the gap and the
  // edge, holds the notebook at its 280px or more, so nothing is stamped but
  // the panes themselves.
  for (const viewport of [1232, 1265, 1425, 1600]) {
    const r = run({ viewport });
    assert.deepEqual(r.props, {}, String(viewport));
    assert.deepEqual(r.attrs, PANES, String(viewport));
  }
  // A pixel narrower, the column moves the one pixel the notebook needs.
  assert.equal(run({ viewport: 1231 }).props[MOVE_PROP], "-1px 0");
  // From a 1200px page the move grows as the margin narrows to 320, and from
  // there to an 1100px window the column keeps the whole 320 (SZ-20), which
  // leaves the panel 264 beside the column's padding, the gap and the edge:
  // the column moves those 16px, minimized or expanded, and no further.
  assert.equal(run({ viewport: 1216 }).props[MOVE_PROP], "-8px 0");
  for (const viewport of [1085, 1100, 1150, 1185, 1199]) {
    assert.equal(run({ viewport }).props[MOVE_PROP], "-16px 0", String(viewport));
  }
});

test("the panes are stamped alike whatever start was kept; nothing without the desk", () => {
  // 1085px (an 1100px window less its scrollbar): where the Notebook moves
  // the column 16px (SZ-20: the margin kept at 320 leaves the panel 264).
  const moved = run({ viewport: 1085 });
  assert.equal(moved.props[MOVE_PROP], "-16px 0");
  assert.deepEqual(moved.attrs, PANES);
  const kept = [
    { "lit-desk-min": "1" },
    { "lit-desk-min": "0", "lit-desk-start": "min" },
    { "lit-desk-min": "0", "lit-desk-panel": "closed" },
    { "lit-desk-min": "0", "lit-desk-start": "closed" },
  ];
  for (const stored of kept) {
    const r = run({ stored, viewport: 1085 });
    assert.deepEqual(r.props, moved.props, JSON.stringify(stored));
    assert.deepEqual(r.attrs, moved.attrs, JSON.stringify(stored));
  }
  // A phone or tablet never has the desk.
  const off = run({ ua: UA.iphone, touch: 5, stored: { "lit-desk-min": "0" }, viewport: 1085 });
  assert.deepEqual(off.props, {});
  assert.deepEqual(off.attrs, {});
  assert.deepEqual(run({ ua: UA.iphone, touch: 5, viewport: 1085 }).props, {});
  assert.deepEqual(run({ ua: UA.mac, touch: 5, viewport: 1085 }).props, {});
});

test("E137: the reader's widths stamp the column's center, since they leave it off center, and no move", () => {
  const session = { "lit-desk-measure": "50", "lit-desk-width": "360" };
  for (const viewport of [1009, 1085, 1265, 1440]) {
    const r = run({ session, viewport });
    const want = firstPaint({ viewport, ch: chPx(), char: charPx(), kept: { measure: 50, width: 360 } });
    assert.ok(want.widths, String(viewport));
    assert.equal(MOVE_PROP in r.props, false, String(viewport));
    // The column ends GAP before the notebook, which ends EDGE before the window's edge.
    const right = viewport - EDGE - want.widths.width - GAP;
    const columnWidth = want.widths.measure * chPx() + FIRST_PAINT.pad;
    assert.ok(Math.abs(parseFloat(r.props["--desk-bar-center"]) - (right - columnWidth / 2)) < 1e-9, String(viewport));
    assert.deepEqual(r.props, stamps(want), String(viewport));
  }
});
