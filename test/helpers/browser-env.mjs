// test/helpers/browser-env.mjs
//
// A browser for Node tests of the desk's DOM code (Audit 8: tests that drive
// the code rather than read its source). Importing this file installs a
// happy-dom window as the globals a browser module expects (`document`,
// `window`, `HTMLElement`, `CSS`, `requestAnimationFrame`, …) and registers
// vite-hooks.mjs, so `import.meta.env` and stylesheet imports load in Node.
// Import it before the module under test, which then has to be imported with
// `await import(...)` so the hooks are in place first.
//
//   import { settle, resetDom } from "./helpers/browser-env.mjs";
//   const { createNotebookList } = await import("../src/scripts/desk/notebook-list.js");
//
// It is not a full browser: no layout (sizes are 0), no IndexedDB (use
// fake-indexeddb, or a fake store), and focus moves only by `.focus()`.

import { register } from "node:module";
import { GlobalWindow } from "happy-dom";

register("./vite-hooks.mjs", import.meta.url);

export const window = new GlobalWindow({ url: "http://localhost/", settings: { disableCSSFileLoading: true, disableJavaScriptFileLoading: true } });

// Every window property Node's global object lacks, its own and its classes'
// (as @happy-dom/global-registrator does).
const names = new Set();
for (let o = window; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) {
  for (const key of Object.getOwnPropertyNames(o)) names.add(key);
}
for (const key of names) {
  if (key === "constructor") continue;
  if (key in globalThis || key === "undefined" || key === "NaN" || key === "Infinity") continue;
  try {
    Object.defineProperty(globalThis, key, { value: window[key], configurable: true, writable: true });
  } catch {
    // A read-only Node global keeps Node's own.
  }
}
for (const key of ["document", "window", "navigator", "location", "history", "localStorage", "sessionStorage", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "matchMedia", "CSS", "Event", "CustomEvent", "KeyboardEvent", "MouseEvent", "FocusEvent", "InputEvent"]) {
  if (window[key] === undefined) continue;
  Object.defineProperty(globalThis, key, { value: key === "window" ? window : window[key], configurable: true, writable: true });
}
globalThis.window = window;
// happy-dom has no `Option` constructor; the desk builds selects with it.
if (typeof globalThis.Option !== "function") {
  globalThis.Option = function Option(text = "", value, defaultSelected = false, selected = false) {
    const o = document.createElement("option");
    o.textContent = text;
    if (value !== undefined) o.value = value;
    o.defaultSelected = defaultSelected;
    o.selected = selected;
    return o;
  };
  window.Option = globalThis.Option;
}
window.CSS ??= {};
window.CSS.escape ??= (s) => String(s).replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`);
globalThis.CSS = window.CSS;

/** Lets pending promises, timers up to `ms`, and animation frames run. */
export async function settle(ms = 0) {
  await new Promise((r) => setTimeout(r, ms));
  await new Promise((r) => window.requestAnimationFrame(() => r()));
  await new Promise((r) => setTimeout(r, 0));
}

/**
 * Waits until Study (desk-page.js, just imported) has drawn: its "Loading
 * Study…" line gone and a pane in its place, then `settle(80)` for what
 * follows. It opens the notebook first, which a busy computer can take longer
 * over than any fixed wait allows, and a test that went on then read an empty
 * page.
 */
export async function studyDrawn(ms = 10000) {
  const end = Date.now() + ms;
  while (document.querySelector(".desk-page__loading") || !document.querySelector(".desk-ws__panes > .desk-pane")) {
    if (Date.now() > end) throw new Error("timed out waiting for Study to draw");
    await new Promise((r) => setTimeout(r, 10));
  }
  await settle(80);
}

/** An empty body and a fresh address, between tests. */
export function resetDom(url = "http://localhost/") {
  document.body.innerHTML = "";
  window.happyDOM.setURL(url);
}

// happy-dom's canvas has no 2d context; the desk measures text with one
// (margin.js). A stub whose measurements are all zero is enough where a test
// is not about layout.
const canvasProto = window.HTMLCanvasElement?.prototype;
if (canvasProto) {
  canvasProto.getContext = function getContext() {
    return {
      font: "",
      measureText: (t) => ({ width: String(t).length * 8, fontBoundingBoxAscent: 0, actualBoundingBoxAscent: 0 }),
      fillRect() {},
      clearRect() {},
    };
  };
}

// Node's BroadcastChannel keeps the process alive until closed; the desk opens
// one and never closes it (a page's channel lives as long as the page), so a
// test file that imports such a module would never exit. Unreferenced, it
// doesn't hold the process.
if (typeof globalThis.BroadcastChannel === "function") {
  const RealChannel = globalThis.BroadcastChannel;
  globalThis.BroadcastChannel = class extends RealChannel {
    constructor(name) {
      super(name);
      this.unref?.();
    }
  };
}
