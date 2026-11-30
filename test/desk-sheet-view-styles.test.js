// Audit 8, LG8-10: a phone showing a shared sheet brings only the sheets' own
// look, desk-sheet-view.css (a sheet's formatted text and its buttons), not
// all of desk.css (about 200 KB) that it used to add through boot.js. Checked
// by what the viewer's module downloads, its static imports (a `?inline`
// stylesheet counted as its file), as desk-search-styles.test.js checks the
// search's.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
// The last test draws the viewer (SH-46), so this file runs in a browser of happy-dom's.
import "./helpers/browser-env.mjs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const STATIC_IMPORT = /^\s*(?:import|export)\s[^;]*?\sfrom\s+["'](\.[^"']+)["']|^\s*import\s+["'](\.[^"']+)["']/gm;

function staticClosure(entry) {
  const seen = new Set();
  const walk = (file) => {
    const rel = relative(root, file).replaceAll("\\", "/");
    if (seen.has(rel)) return;
    seen.add(rel);
    if (!/\.m?js$/.test(file)) return;
    for (const m of readFileSync(file, "utf8").matchAll(STATIC_IMPORT)) {
      const to = join(dirname(file), (m[1] ?? m[2]).replace(/\?.*$/, ""));
      if (existsSync(to)) walk(to);
    }
  };
  walk(join(root, entry));
  return seen;
}

test("LG8-10: the phone's sheet viewer carries desk-sheet-view.css and none of the desk's other sheets", () => {
  const closure = staticClosure("src/scripts/desk/sheets/sheet-page.js");
  for (const heavy of ["src/styles/desk.css", "src/styles/desk-search.css", "src/styles/desk-tab.css", "src/scripts/desk/boot.js"]) {
    assert.ok(!closure.has(heavy), `the viewer reaches ${heavy}`);
  }
  assert.ok(closure.has("src/styles/desk-sheet-view.css"));
  const page = read("src/scripts/desk/sheets/sheet-page.js");
  assert.match(page, /export async function showSharedOnPhone\(root, fragment\) \{\s*addSheetViewStyle\(\);/);
  // A computer's sheet page still gets all of the desk's styles, first.
  assert.match(page, /\(await import\("\.\.\/boot\.js"\)\)\.addDeskStyle\(\);/);
});

test("LG8-10: every desk page adds desk-sheet-view.css ahead of desk.css", () => {
  const closure = staticClosure("src/scripts/desk/boot.js");
  assert.ok(closure.has("src/styles/desk-sheet-view.css"));
  assert.match(read("src/scripts/desk/boot.js"), /addSearchStyle\(\);\s*addSheetViewStyle\(\);\s*if \(document\.querySelector\("style\[data-desk\]"\)\) return;/);
});

test("LG8-10: a sheet's text, its buttons and the highlight tints are styled in desk-sheet-view.css alone", () => {
  const view = read("src/styles/desk-sheet-view.css");
  const desk = read("src/styles/desk.css");
  for (const [what, re] of [
    [".desk-rich {", /^\.desk-rich \{/m],
    ["a named color", /\[data-color="red"\] \{/],
    ["a background", /\[data-mark="yellow"\] \{/],
    // TY-11: a sheet's serif is Literata on a phone's shared sheet too.
    ["the serif's rule", /\[data-font="serif"\] \{/],
    ["Literata's faces", /font-family: "Literata Variable";/],
    [".desk-sheet__btn {", /^\.desk-sheet__btn \{/m],
    ["--desk-rich-red", /--desk-rich-red:/],
    ["--desk-hl-yellow", /--desk-hl-yellow:/],
  ]) {
    assert.match(view, re, `${what} is in desk-sheet-view.css`);
    assert.doesNotMatch(desk, re, `${what} is in desk.css too`);
  }
});

/* ── SH-46: what the phone draws is styled where the phone loads it ───── */

// Featherboa's Phase 11f. The phone loads Layout's stylesheets and the /sheets
// page's own (both read from their imports here, so the lists can't drift),
// and of Study's only desk-sheet-view.css. So a class the viewer draws that
// one of Study's sheets styles must be styled in one of the phone's too, or
// the phone draws it bare: its page rules go in pages/sheets-page.css, and
// what it borrows from Study (a sheet's formatted words, Literata) in
// desk-sheet-view.css. Drawn as sheet-share-gate.js draws it, with words in
// every style a sheet can set.

const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const cssImports = (file) => [...read(file).matchAll(/^import "\.\.\/styles\/([^"]+\.css)";/gm)].map((m) => `src/styles/${m[1]}`);

test("SH-46: every class the phone's viewer draws that Study's stylesheets style is styled in one the phone loads", async () => {
  const phoneSheets = [...cssImports("src/layouts/Layout.astro"), ...cssImports("src/pages/sheets.astro"), "src/styles/desk-sheet-view.css"];
  assert.ok(phoneSheets.includes("src/styles/kit.css") && phoneSheets.includes("src/styles/pages/sheets-page.css"), "the imports were read");
  const studySheets = readdirSync(join(root, "src/styles"))
    .filter((f) => /^desk.*\.css$/.test(f) && f !== "desk-sheet-view.css")
    .map((f) => `src/styles/${f}`);
  assert.ok(studySheets.includes("src/styles/desk.css"));
  const phoneCss = phoneSheets.map((f) => noComments(read(f))).join("\n");
  const studyCss = studySheets.map((f) => [f, noComments(read(f))]);

  const { createSheet, makeModule } = await import("../src/lib/desk-sheets.mjs");
  const { shareFragment } = await import("../src/lib/desk-sheet-share.mjs");
  const { showSharedOnPhone } = await import("../src/scripts/desk/sheets/sheet-page.js");
  const words = [
    "<h2>Opening</h2>",
    '<p><strong>Bold</strong>, <em>italic</em>, <u>under</u>, <s>struck</s>, <a href="https://litbible.net/john-3/">a link</a>, John 3:16, ',
    '<span data-font="serif">Literata</span>, <span data-font="display">Fraunces</span>, <span data-font="atkinson">Atkinson</span>, ',
    '<span data-size="small">small</span>, <span data-size="large">large</span>, <span data-color="red">red</span>, <span data-mark="yellow">marked</span>.</p>',
    "<ul><li>One</li></ul><ol><li>Two</li></ol><blockquote><p>Quoted</p></blockquote><hr>",
  ].join("");
  const sheet = createSheet(
    {
      title: "Every style",
      subtitle: "On a phone",
      modules: [
        makeModule("text", { html: words }),
        makeModule("question", { html: "<p>What do you notice?</p>", answer: "<p>The leader’s answer</p>" }),
        makeModule("space", { lines: 2 }),
        makeModule("text", { html: "<p>Only the leader</p>", leaderOnly: true }),
      ],
    },
    { now: new Date().toISOString(), client: "web/test", contentVersion: "v1" },
  );
  const box = document.createElement("div");
  box.dataset.sheetPage = "";
  document.body.replaceChildren(box);
  await showSharedOnPhone(box, await shareFragment(sheet, { scope: "leader" }));
  const end = Date.now() + 5000;
  while (!box.querySelector(".sheet-copy .desk-rich") || box.querySelector('[aria-busy="true"]')) {
    if (Date.now() > end) throw new Error("the viewer never drew the paper");
    await new Promise((r) => setTimeout(r, 10));
  }

  const drawn = new Set([box, ...box.querySelectorAll("*")].flatMap((el) => [...el.classList]));
  assert.ok(drawn.has("sheets-page__desk") && drawn.has("kit-btn") && drawn.has("desk-rich"), "the viewer was drawn");
  const styled = (css, cls) => new RegExp(`\\.${cls.replace(/[^\w-]/g, "\\$&")}(?![\\w-])`).test(css);
  const bare = [];
  for (const cls of drawn) {
    const studyOnly = studyCss.filter(([, css]) => styled(css, cls)).map(([f]) => f);
    if (studyOnly.length && !styled(phoneCss, cls)) bare.push(`.${cls} (styled only in ${studyOnly.join(", ")})`);
  }
  assert.deepEqual(bare, [], "a class the phone draws is styled only where the phone never loads it");

  // A sheet's own styles (Style's fonts, sizes, colors, and marks) are desk-sheet-view.css's.
  const view = noComments(read("src/styles/desk-sheet-view.css"));
  const set = [...box.querySelectorAll(".desk-rich span")].flatMap((el) =>
    ["font", "size", "color", "mark"].filter((k) => el.dataset[k]).map((k) => `[data-${k}="${el.dataset[k]}"]`),
  );
  assert.equal(set.length, 7, `every styled span reached the paper: ${set.join(" ")}`);
  for (const attr of set) assert.ok(view.includes(attr), `${attr} has its look in desk-sheet-view.css`);
});
