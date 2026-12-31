// E298: a reference's hover preview is never left over a page its link has
// left. Choosing a sheet in Study's pick window put the pointer on a search
// result's reference, and the Search tab went as the sheet's place opened, so
// the preview opened for a link no longer on the page, stood at the window's
// top left over the sidebar (it had no place to stand by), and stayed: no
// pointerout comes from a link taken out under the pointer. Now a link gone
// previews nothing, and a hover's preview whose link goes closes at the
// pointer's next move. happy-dom has no layout, so this is about which
// panels are open, not where they stand.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { resetDom, settle } from "./helpers/browser-env.mjs";

const { closePanel, currentPanel, showPanel, currentOver } = await import("../src/scripts/lit-panel.js");
await import("../src/scripts/ref-preview.js");

const realFetch = globalThis.fetch;

beforeEach(() => {
  resetDom();
  globalThis.fetch = async () => ({ ok: true, json: async () => Array.from({ length: 28 }, (_, i) => `Words of verse ${i + 1}.`) });
});

afterEach(() => {
  closePanel({ force: true });
  globalThis.fetch = realFetch;
});

function point(type, el) {
  const Pointer = window.PointerEvent ?? window.MouseEvent;
  const e = new Pointer(type, { bubbles: true, pointerType: "mouse" });
  if (e.pointerType !== "mouse") Object.defineProperty(e, "pointerType", { value: "mouse" });
  el.dispatchEvent(e);
}

/** A list of results, as the Search tab draws them, its first row's reference a link. */
function results() {
  const list = document.createElement("ul");
  list.innerHTML = '<li><a class="search-row__link desk-search__link" href="/2corinthians-4/#v13">2 Corinthians 4:13</a></li>';
  const sheet = document.createElement("div");
  sheet.className = "sheet";
  sheet.textContent = "The sheet's page";
  document.body.append(list, sheet);
  return { list, link: list.querySelector("a"), sheet };
}

test("a link taken out of the page while its preview waits to open previews nothing", async () => {
  const { list, link } = results();
  point("pointerover", link);
  await settle(100);
  list.remove(); // the Search tab goes as the sheet's place opens
  await settle(400);
  assert.equal(currentPanel(), null);
  assert.equal(currentOver(), null);
  assert.equal(document.querySelector(".lit-panel--preview"), null);
});

test("a hover's preview whose link leaves the page closes at the pointer's next move", async () => {
  const { list, link, sheet } = results();
  point("pointerover", link);
  await settle(400);
  const p = currentPanel();
  assert.equal(p?.kind, "preview", "the preview opened while its link was there");
  list.remove();
  // Over the preview itself, it stays, for the reader reading it.
  point("pointerover", p.el);
  assert.equal(currentPanel()?.kind, "preview");
  point("pointerover", sheet);
  assert.equal(currentPanel(), null, "gone at the next move elsewhere");
  assert.equal(p.el.isConnected, false);
});

test("a preview opened on purpose, by a tap, keeps its × when its link goes", async () => {
  const { list, link, sheet } = results();
  const panel = document.createElement("div");
  panel.className = "lit-panel--preview";
  showPanel(link, panel, { extra: { kind: "preview", hover: false } });
  list.remove();
  point("pointerover", sheet);
  assert.equal(currentPanel()?.kind, "preview");
});
