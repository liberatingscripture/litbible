// Featherboa's old addresses keep working (SITE-FEATHERBOA-BUILD.md, "Checks":
// "The old addresses"). Installed apps, Study, and readers' bookmarks link
// them, so each one lands where what it named went. The license's three
// fragments are here (FP-19); Read View's /read/<book>, with its #ch-N and
// verse anchors, since Phase 4 (WB-44); /notebook, forwarding with its
// anchors to the Notebook's place in Study, since Phase 10 (NB-30); and
// /sheets and /collections, forwarding to their lists and records in Study,
// since Phase 11d (/sheets keeping what only it hosts). Read
// View's rules themselves are tested in read-view-retirement.test.js; here
// each page's own script runs at each address. One old address is the
// exception: Study left /desk for /study in Phase 9c, and /desk and
// /desk/help answer the 404 page (ST-12), since only the preview's few
// readers ever had them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { runInNewContext } from "node:vm";
import { repo } from "./helpers/featherboa-css.mjs";
import { BOOKS, BOOK_ORDER } from "../src/data/books.js";
import { parseAddress, placeAddress } from "../src/lib/desk-study.mjs";

const read = (rel) => readFileSync(join(repo, rel), "utf8");

/** The inline script in /read's head that forwards the license's fragments. */
function forwardingScript() {
  const page = read("src/pages/read.astro");
  const m = /<script\s+slot="head"\s+is:inline\s+set:html=\{`([^`]*location\.replace[^`]*)`\}\s*\/>/.exec(page);
  assert.ok(m, "read.astro has an is:inline head script that calls location.replace");
  return m[1];
}

/** Runs the script at a hash; returns where it sent the reader, or null. */
function landing(script, hash) {
  let to = null;
  const location = {
    hash,
    replace(url) {
      to = url;
    },
  };
  runInNewContext(script, { location });
  return to;
}

test("/read forwards the license's three fragments to /license, keeping each", () => {
  const script = forwardingScript();
  for (const hash of ["#license", "#license-terms", "#sblgnt-disclaimer"]) {
    assert.equal(landing(script, hash), `/license/${hash}`, hash);
  }
});

test("/read leaves every other address alone", () => {
  const script = forwardingScript();
  for (const hash of ["", "#", "#ch-3", "#licence", "#license-terms-x", "#LICENSE", "#main"]) {
    assert.equal(landing(script, hash), null, hash || "(no hash)");
  }
});

test("/read's forwarding never throws, even where location can't be read", () => {
  const script = forwardingScript();
  assert.doesNotThrow(() => runInNewContext(script, {}));
});

test("/license holds the three ids the old fragments name", () => {
  const page = read("src/pages/license.astro");
  for (const id of ["license", "license-terms", "sblgnt-disclaimer"]) {
    assert.ok(new RegExp(`\\sid="${id}"`).test(page), `license.astro has id="${id}"`);
  }
});

/** Every file under a directory of the repo, as repo-relative paths. */
function walk(dir) {
  return readdirSync(join(repo, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    return e.isDirectory() ? walk(rel) : [rel];
  });
}

test("nothing the site serves or links from still points at /read#license", () => {
  // The records (STUDY-DESK*.md, FIXLIST.md, the audits) keep the old
  // address as history, and it forwards; everything else moved (FP-21).
  // license.astro names the old addresses in the comment that explains them.
  const files = [
    ...walk("src").filter((rel) => rel !== "src/pages/license.astro"),
    "LICENSE",
    "CONTRIBUTING.md",
    "README.md",
    "public/llms.txt",
    "public/llms-full.txt",
  ];
  const old = /\/read\/?#(license|license-terms|sblgnt-disclaimer)\b/;
  const left = files.filter((rel) => old.test(read(rel)));
  assert.deepEqual(left, []);
});

// ---------- Study's address (Phase 9c, ST-12) ----------

test("Study is built at /study and the help page at /help; /desk, /desk/help, and /study/help are not", () => {
  assert.ok(existsSync(join(repo, "src/pages/study.astro")), "/study is built");
  assert.ok(existsSync(join(repo, "src/pages/help.astro")), "/help is built");
  for (const rel of ["src/pages/desk.astro", "src/pages/desk", "src/pages/desk/index.astro", "src/pages/desk/help.astro", "src/pages/study/help.astro"]) {
    assert.ok(!existsSync(join(repo, rel)), `${rel} builds nothing`);
  }
});

test("/notebook/help forwards to /help; /desk, /desk/help, and /study/help forward nowhere", async () => {
  const config = read("astro.config.mjs");
  const block = /redirects:\s*\{([^}]*)\}/.exec(config)?.[1];
  assert.ok(block, "astro.config.mjs has a redirects block");
  assert.match(block, /'\/notebook\/help':\s*'\/help\/'/, "the help page's first address lands on its own");
  assert.doesNotMatch(block, /['"]\/desk/, "no redirect from /desk (ST-12)");
  assert.doesNotMatch(block, /['"]\/study/, "nor from /study/help, which only the preview had (Q494)");
  assert.ok(!existsSync(join(repo, "public/_redirects")), "and no _redirects file to hold one");
  // The 404 page guesses scripture addresses alone, so /desk lands on it.
  const { resolveMistypedPath } = await import(pathToFileURL(join(repo, "src/scripts/search-core.js")).href);
  for (const path of ["/desk", "/desk/", "/desk/help", "/desk/help/", "/study/help", "/study/help/"]) {
    assert.equal(resolveMistypedPath(path), null, `${path} answers the 404 page`);
  }
});

// ---------- Read View's /read/<book> (Phase 4, WB-44) ----------

const redirectScript = pathToFileURL(join(repo, "src/scripts/read-view-redirect.js")).href;
let run = 0;

/**
 * Runs /read/<book>'s own page script (read-view-redirect.js) at an address,
 * as the browser would; returns where `location.replace` sent the reader, or
 * null. Each run imports a fresh copy of the module.
 */
async function forwardsTo(pathname, hash = "") {
  let to = null;
  globalThis.window = {
    location: {
      pathname,
      hash,
      replace(url) {
        to = url;
      },
    },
  };
  try {
    await import(`${redirectScript}?run=${++run}`);
  } finally {
    delete globalThis.window;
  }
  return to;
}

/** `/john-3/` (and any `#fragment`) names a chapter page the build makes. */
function isChapterPage(address) {
  const m = /^\/([a-z0-9]+)-(\d+)\/(#[\w-]+)?$/.exec(address ?? "");
  return Boolean(m) && existsSync(join(repo, `src/data/chapters/${m[1]}-${m[2]}.json`));
}

test("/read/<book> forwards every book to its first chapter, with or without the slash", async () => {
  for (const book of BOOK_ORDER) {
    for (const path of [`/read/${book}/`, `/read/${book}`]) {
      const to = await forwardsTo(path);
      assert.equal(to, `/${book}-1/`, path);
      assert.ok(isChapterPage(to), `${to} is a chapter page`);
    }
  }
});

test("/read/<book>#ch-N lands on that chapter's page, every chapter of every book", async () => {
  for (const book of BOOK_ORDER) {
    for (let n = 1; n <= BOOKS[book]; n++) {
      const to = await forwardsTo(`/read/${book}/`, `#ch-${n}`);
      assert.equal(to, `/${book}-${n}/`, `${book} #ch-${n}`);
      assert.ok(isChapterPage(to), `${to} is a chapter page`);
    }
  }
});

test("/read/<book> keeps a verse or block anchor, and a missing chapter falls back to the book's start", async () => {
  assert.equal(await forwardsTo("/read/luke/", "#luke-10-v25"), "/luke-10/#v25");
  assert.equal(await forwardsTo("/read/john/", "#john-3-v16b"), "/john-3/#v16b");
  assert.equal(await forwardsTo("/read/john/", "#john-8-p9"), "/john-8/#john-8-p9");
  assert.equal(await forwardsTo("/read/john/", "#ch-22"), "/john-1/");
  assert.equal(await forwardsTo("/read/john/", "#somewhere"), "/john-1/");
});

test("the script leaves every address that isn't /read/<book> alone", async () => {
  for (const path of ["/read/", "/read", "/john-3/", "/read/john/3/", "/read/johnny/", "/"]) {
    assert.equal(await forwardsTo(path, "#ch-3"), null, path);
  }
});

test("/read/<book> is built for every book, runs that script, and works without it", () => {
  const page = read("src/pages/read/[book].astro");
  assert.match(page, /BOOK_ORDER\.filter\(/, "its paths are every book in BOOK_ORDER");
  assert.match(page, /import\s+"\.\.\/\.\.\/scripts\/read-view-redirect\.js";/, "the page runs the forwarding script");
  assert.match(page, /<noscript><meta http-equiv="refresh" content=\{`0; url=\$\{first\}`\} \/><\/noscript>/, "a meta refresh without scripts");
  assert.match(page, /const first = `\/\$\{bookKey\}-1\/`;/, "the fallback is the book's first chapter");
  assert.match(page, /<meta name="robots" content="noindex" \/>/, "never indexed");
  assert.match(page, /<a href=\{first\}>/, "a plain link for anyone the refresh doesn't move");
});

// ---------- /notebook (Phase 10, NB-30) ----------

/** /notebook's inline forwarding script, its place written in as Astro writes it. */
function notebookForward() {
  const page = read("src/pages/notebook.astro");
  const place = /const place = "([^"]+)";/.exec(page)?.[1];
  const body = /const forward = `([^`]+)`;/.exec(page)?.[1];
  assert.ok(place && body, "notebook.astro has its place and its forwarding script");
  return { place, script: body.replaceAll("${place}", place) };
}

/** Runs it at an address; returns where it sent the reader, or null. */
function notebookLanding(search, hash) {
  let to = null;
  const location = {
    search,
    hash,
    replace(url) {
      to = url;
    },
  };
  runInNewContext(notebookForward().script, { location });
  return to;
}

test("/notebook forwards to the Notebook's place in Study, keeping each anchor (NB-30)", () => {
  assert.equal(notebookForward().place, placeAddress({ kind: "notebook" }), "the place's own address");
  for (const hash of ["", "#backup", "#whats-new", "#labels", "#q=grace%20%26%20peace", "#anything"]) {
    assert.equal(notebookLanding("", hash), `/study/?notebook${hash}`, hash || "(no hash)");
  }
});

test("/notebook keeps the address's other parameters, and names the place once", () => {
  assert.equal(notebookLanding("?x=1", "#backup"), "/study/?notebook&x=1#backup");
  assert.equal(notebookLanding("?notebook", ""), "/study/?notebook");
  assert.equal(notebookLanding("?notebook=1&x=1", ""), "/study/?notebook&x=1");
  assert.equal(notebookLanding("?", ""), "/study/?notebook");
  // Study reads each as the Notebook's place.
  for (const search of ["?notebook", "?notebook&x=1"]) {
    assert.deepEqual(parseAddress("/study/", search).place, { kind: "notebook" }, search);
  }
});

test("/notebook's forwarding never throws, even where location can't be read", () => {
  assert.doesNotThrow(() => runInNewContext(notebookForward().script, {}));
});

test("/notebook works without scripts, is never indexed, and is no page of its own", () => {
  const page = read("src/pages/notebook.astro");
  assert.match(page, /<noscript><meta http-equiv="refresh" content=\{`0; url=\$\{place\}`\} \/><\/noscript>/, "a meta refresh without scripts");
  assert.match(page, /<meta name="robots" content="noindex" \/>/, "never indexed");
  assert.match(page, /<script is:inline set:html=\{forward\} \/>/, "the script runs before anything paints");
  assert.match(page, /<a href=\{place\}>/, "a plain link for anyone the refresh doesn't move");
  assert.doesNotMatch(page, /data-notebook-page|import Layout/, "no Layout, and nothing for the desk's gate");
  assert.doesNotMatch(read("src/scripts/desk-gate.js"), /notebook-page/, "the gate loads no notebook page");
});

// ---------- /sheets and /collections (Phase 11d, ST-14, HD-18) ----------

/** A page's inline forwarding script, as its frontmatter writes it. */
function pageForward(rel) {
  const body = /const forward = `([^`]+)`;/.exec(read(rel))?.[1];
  assert.ok(body, `${rel} has its forwarding script`);
  return body;
}

/**
 * Runs a page's script at an address, with a history entry; returns where it
 * sent the reader (null where it stayed), whether it marked the page as being
 * forwarded, and the history entry it left. `desk` is a computer with Study's
 * preview on (`<html data-desk="on">`, stamped before the script runs). A
 * script that gives the entry another address and reloads it has sent the
 * reader to that address, its entry going with it.
 */
function forwardFrom(rel, search, hash = "", state = null, { desk = false } = {}) {
  let to = null;
  let reloaded = false;
  const marks = [];
  const history = {
    state,
    url: null,
    replaceState(next, _title, url) {
      this.state = next;
      this.url = url;
    },
  };
  const location = {
    search,
    hash,
    replace(url) {
      to = url;
    },
    reload() {
      reloaded = true;
    },
  };
  const document = {
    documentElement: {
      setAttribute: (name) => marks.push(name),
      getAttribute: (name) => (name === "data-desk" && desk ? "on" : null),
    },
  };
  runInNewContext(pageForward(rel), { location, history, document, URLSearchParams });
  if (reloaded) to = history.url;
  return { to, marked: marks.includes("data-forwarding"), entry: history.state, reloaded };
}

/** Study reads the landing as the old page's address named it: the same place, and the same start. */
function sameArrival(oldPath, search, landing) {
  const was = parseAddress(oldPath, search);
  const url = new URL(landing, "https://litbible.net");
  const now = parseAddress(url.pathname, url.search);
  assert.deepEqual(now.place, was.place, `${oldPath}${search}: the place`);
  assert.equal(now.start, was.start, `${oldPath}${search}: what it starts`);
}

test("/sheets forwards a sheet, its present mode, and the list to their places in Study", () => {
  const cases = [
    ["", "", "/study/?sheets"],
    ["?id=s-1", "", "/study/?sheet=s-1"],
    ["?id=s-1&view=present", "", "/study/?sheet=s-1&present"],
    ["?id=s-1&view=edit", "", "/study/?sheet=s-1"],
    ["?id=s-1&view=edit&from=desk", "", "/study/?sheet=s-1"],
    ["?new", "", "/study/?sheets&new"],
    ["?view=edit", "", "/study/?sheets"],
    ["?x=1&id=s-1", "#x", "/study/?sheet=s-1&x=1#x"],
    // An id Study can't name lands on the list, as the old address reads.
    ["?id=a%20b", "", "/study/?sheets"],
    [`?id=${"x".repeat(81)}`, "", "/study/?sheets"],
    ["?id=a%20b&view=present", "", "/study/?sheets"],
    // The Sheets tour runs in Study's list since Phase 13 (SH-40).
    ["?sheet-tour", "", "/study/?sheets&sheet-tour"],
    ["?x=1&sheet-tour", "#x", "/study/?sheets&x=1&sheet-tour#x"],
  ];
  for (const [search, hash, want] of cases) {
    const { to, marked } = forwardFrom("src/pages/sheets.astro", search, hash);
    assert.equal(to, want, search || "(no query)");
    assert.ok(marked, `${search || "(no query)"}: the page is marked, so sheet-page.js draws nothing`);
    sameArrival("/sheets/", search, to);
  }
  assert.equal(placeAddress({ kind: "sheet-list" }), "/study/?sheets", "the list's own address");
  assert.equal(placeAddress({ kind: "sheet", id: "s-1" }), "/study/?sheet=s-1", "a sheet's own address");
});

test("/sheets stays for the presenter's window and a shared sheet where Study isn't on", () => {
  const stays = [
    ["?id=s-1&view=presenter", "", null, false, "the presenter view's window"],
    ["?id=s-1&view=presenter", "", null, true, "the presenter view's window, with Study on"],
    ["", "#share1.abc", null, false, "a shared link on a phone, or a computer without Study's preview, before its fragment is taken"],
    ["", "", { litSharedSheet: "share1.abc" }, false, "a shared sheet there, reloaded"],
    ["?own", "#share1.abc", null, false, "a reader's own sheet, opened by an app, its mark kept for the viewer"],
    ["", "", { litSharedSheet: 7 }, true, "a history entry holding no share"],
  ];
  for (const [search, hash, state, desk, why] of stays) {
    const { to, marked, entry } = forwardFrom("src/pages/sheets.astro", search, hash, state, { desk });
    assert.equal(to, null, why);
    assert.equal(marked, false, `${why}: unmarked, so the page draws it`);
    assert.equal(entry, state, `${why}: the history entry left as it was`);
  }
  assert.match(read("src/scripts/desk/sheets/sheet-page.js"), /hasAttribute\("data-forwarding"\)\) return;/, "the page's script stands aside while it forwards");
});

test("/sheets opens a shared sheet as Study's shared place on a computer with Study on, its sheet in the history entry, never the address (SH-42)", () => {
  const cases = [
    ["", "#share1.abc", null, "/study/?shared", "a shared link"],
    ["", "", { litSharedSheet: "share1.abc" }, "/study/?shared", "a shared sheet reloaded on /sheets"],
    ["?utm_source=mail", "#share1.abc", null, "/study/?shared&utm_source=mail", "with another parameter"],
    ["?own", "#share1.abc", null, "/study/?shared", "an app's mark on its reader's own sheet goes"],
    ["?own=1&utm_source=mail", "#share1.abc", null, "/study/?shared&utm_source=mail", "the mark alone"],
  ];
  for (const [search, hash, state, want, why] of cases) {
    const { to, marked, entry, reloaded } = forwardFrom("src/pages/sheets.astro", search, hash, state, { desk: true });
    assert.equal(to, want, why);
    assert.ok(reloaded, `${why}: the entry is reloaded at Study's address`);
    // Copied out of the script's own context, whose objects have its own prototype.
    assert.deepEqual({ ...entry }, { litSharedSheet: "share1.abc" }, `${why}: the sheet rides in the history entry`);
    assert.doesNotMatch(to, /share1/, `${why}: and never in the address`);
    assert.ok(marked, `${why}: the page is marked, so sheet-page.js draws nothing`);
    assert.deepEqual(parseAddress("/study/", new URL(to, "https://litbible.net").search).place, { kind: "shared" }, `${why}: Study reads the shared place`);
  }
  assert.equal(placeAddress({ kind: "shared" }), "/study/?shared", "the shared place's own address");
});

test("/sheets' forwarding never throws, even where location or history can't be read", () => {
  assert.doesNotThrow(() => runInNewContext(pageForward("src/pages/sheets.astro"), {}));
});

test("/sheets runs its forwarding in the head, before anything paints", () => {
  assert.match(read("src/pages/sheets.astro"), /<script slot="head" is:inline set:html=\{forward\} \/>/);
});

test("/collections forwards the list and each collection to their places in Study", () => {
  const cases = [
    ["", "", "/study/?collections"],
    ["?id=c-1", "", "/study/?collection=c-1"],
    ["?x=1", "", "/study/?collections&x=1"],
    ["?id=c-1&x=1", "#x", "/study/?collection=c-1&x=1#x"],
    ["?", "", "/study/?collections"],
    ["?id=a%20b", "", "/study/?collections"],
  ];
  for (const [search, hash, want] of cases) {
    const { to } = forwardFrom("src/pages/collections.astro", search, hash);
    assert.equal(to, want, search || "(no query)");
    sameArrival("/collections/", search, to);
  }
  const place = /const place = "([^"]+)";/.exec(read("src/pages/collections.astro"))?.[1];
  assert.equal(place, placeAddress({ kind: "collection-list" }), "its link and its refresh are the list's own address");
});

test("/collections' forwarding never throws, even where location can't be read", () => {
  assert.doesNotThrow(() => runInNewContext(pageForward("src/pages/collections.astro"), {}));
});

test("/collections works without scripts, is never indexed, and is no page of its own", () => {
  const page = read("src/pages/collections.astro");
  assert.match(page, /<noscript><meta http-equiv="refresh" content=\{`0; url=\$\{place\}`\} \/><\/noscript>/, "a meta refresh without scripts");
  assert.match(page, /<meta name="robots" content="noindex" \/>/, "never indexed");
  assert.match(page, /<script is:inline set:html=\{forward\} \/>/, "the script runs before anything paints");
  assert.match(page, /<a href=\{place\}>/, "a plain link for anyone the refresh doesn't move");
  assert.doesNotMatch(page, /data-collections-page|import Layout/, "no Layout, and nothing for the desk's gate");
});
