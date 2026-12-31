#!/usr/bin/env node
// scripts/build-whats-new-shots.mjs
//
// The What's New page's screenshots of the site (src/lib/whats-new.mjs, the
// launch's entry): the Read page and Study, each by day and by night, taken
// in headless Chrome and written to public/images/whats-new/ as WebP. Run by
// hand, never in the build, against a built site (a branch's Cloudflare Pages
// preview, or `npm run preview`):
//
//   npm run build:whats-new-shots -- --base=https://<branch>.litbible.pages.dev
//
// --only=<name> retakes one picture, by day and by night (--only=study-john-1),
// and leaves the others as they are.
//
// Retake them whenever the look they show changes, and before the launch.
// Each is what a computer shows a reader who has met the tour ("I know my way
// around"), at 1200 by 750 with reduced motion. Study opens on Scripture with
// three panes, the LIT at John 1, the Greek, and the Footnotes, and the
// sidebar folded to its icons. Its state is built with Study's own model
// (src/lib/desk-study.mjs), so it is the state a reader could have made.
// The night copy is drawn in the reader's night (whats-new.css swaps them),
// so a picture never lights up a dark page.
//
// Chrome: CHROME=<path>, or where it installs on Windows, macOS, or Linux.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "images", "whats-new");
/** The window: 1215 wide leaves 1200 once the page's scrollbar gutter is cut off. */
const WINDOW = { width: 1215, height: 750 };
const PORT = 9333;

const base = process.argv.find((a) => a.startsWith("--base="))?.slice(7).replace(/\/$/, "");
if (!base) {
  console.error("Usage: npm run build:whats-new-shots -- --base=<a built site's address>");
  process.exit(1);
}
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);

const CHROMES = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const chromePath = CHROMES.find((p) => existsSync(p));
if (!chromePath) {
  console.error("No Chrome found: set CHROME to its path.");
  process.exit(1);
}

/** Scripture in three panes: the LIT at John 1 | the Greek | the Footnotes (This verse and the Notebook behind it), the sidebar folded to its icons. */
async function studyState() {
  const m = await import(pathToFileURL(join(ROOT, "src", "lib", "desk-study.mjs")).href);
  const ref = { kind: "scripture" };
  let s = m.setCount(m.freshState({ passage: "john 1:1" }), ref, 3);
  const tab = (kind) => m.tabsOf(m.getPlace(s, ref)).find((t) => t.tab.kind === kind).tab.id;
  s = m.moveTab(s, ref, tab("greek"), 1);
  for (const kind of ["footnotes", "verse", "mine"]) s = m.moveTab(s, ref, tab(kind), 2);
  s = m.selectTab(s, ref, tab("greek"));
  s = m.selectTab(s, ref, tab("footnotes"));
  const place = m.getPlace(s, ref);
  s = m.withPlace(s, ref, { ...place, widths: { ...place.widths, 3: [0.38, 0.31, 0.31] } });
  s = m.setFolded(s, true);
  return JSON.stringify(m.readState(JSON.stringify(s)));
}

// A reader who chose "I know my way around": no "Start here" line.
const MET = `localStorage.setItem('lit-desk-tour', '["never"]'); localStorage.setItem('lit-desk-page-tour', '["never"]');`;
const SHOTS = [
  { name: "read-john-1", path: "/john-1/", setup: MET },
  { name: "study-john-1", path: "/study/", setup: `${MET} localStorage.setItem('lit-desk-layout', ${JSON.stringify(await studyState())});` },
];
if (only && !SHOTS.some((s) => s.name === only)) {
  console.error(`No picture is named ${only}: ${SHOTS.map((s) => s.name).join(", ")}`);
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "whats-new-shots-"));
const chrome = spawn(chromePath, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
  `--window-size=${WINDOW.width},${WINDOW.height}`, "about:blank",
], { stdio: "ignore" });

try {
  let targets;
  for (let i = 0; i < 100 && !targets; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); } catch { await sleep(200); }
  }
  if (!targets) throw new Error("Chrome did not open its debugging port");
  const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let seq = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { ok, fail } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) fail(new Error(JSON.stringify(msg.error))); else ok(msg.result);
    } else for (const l of listeners) l(msg);
  };
  const send = (method, params = {}) => new Promise((ok, fail) => {
    const id = ++seq;
    pending.set(id, { ok, fail });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const once = (name) => new Promise((r) => {
    const l = (msg) => { if (msg.method === name) { listeners.delete(l); r(msg.params); } };
    listeners.add(l);
  });
  const go = async (url) => { const loaded = once("Page.loadEventFired"); await send("Page.navigate", { url }); await loaded; };
  const run = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { ...WINDOW, deviceScaleFactor: 2, mobile: false });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await go(`${base}/robots.txt`);
  mkdirSync(OUT, { recursive: true });

  for (const shot of SHOTS.filter((s) => !only || s.name === only)) {
    for (const [theme, time] of [["light", "day"], ["dark", "night"]]) {
      await run(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('lit-theme', '${theme}'); ${shot.setup} true`);
      await go(`${base}${shot.path}`);
      await run("document.fonts.ready.then(() => true)");
      await sleep(3000);
      // The body's width: the page keeps a scrollbar's room at its right
      // (scrollbar-gutter), drawn blank even with the scrollbar hidden.
      const page = await run("({ width: Math.round(document.body.getBoundingClientRect().width), desk: document.documentElement.dataset.desk ?? null })");
      if (page.desk !== "on") throw new Error(`${shot.path}: Study is not on (data-desk is ${page.desk})`);
      const { data } = await send("Page.captureScreenshot", { format: "png" });
      const file = join(OUT, `${shot.name}-${time}.webp`);
      const info = await sharp(Buffer.from(data, "base64"))
        .extract({ left: 0, top: 0, width: page.width * 2, height: WINDOW.height * 2 })
        .resize({ width: page.width, height: WINDOW.height })
        .webp({ quality: 82, effort: 6 })
        .toFile(file);
      console.log(`${file}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
    }
  }
  ws.close();
} finally {
  // Close Chrome as a person would, so it lets go of its profile; kill it if it won't.
  const exited = new Promise((r) => chrome.once("exit", r));
  try {
    const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
    const browser = new WebSocket(webSocketDebuggerUrl);
    await new Promise((r, j) => { browser.onopen = r; browser.onerror = j; });
    browser.send(JSON.stringify({ id: 1, method: "Browser.close" }));
  } catch { /* already gone */ }
  await Promise.race([exited, sleep(5000)]);
  if (chrome.exitCode === null) {
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(chrome.pid), "/T", "/F"], { stdio: "ignore" });
    else chrome.kill();
  }
  // Chrome lets go of its profile a moment after it ends.
  for (let i = 0; existsSync(profile) && i < 20; i++) {
    await sleep(500);
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* still held */ }
  }
  if (existsSync(profile)) console.warn(`Left Chrome's profile at ${profile}`);
}
