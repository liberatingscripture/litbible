// The Study Desk tour's two collection cards (D13, decision 22's second answer;
// BVJ, 2026-11-19: "Add to the desk tour"), driven with the real tour and
// runner over a stand-in page. Collections open on their own page until
// Featherboa's Phase 9d (ST-65), so the first card points at the sidebar's
// Collections (Phase 9c; sidebar.js names it `place-collections` for the
// tour); the second opens the LIT tab's verse menu at its "Add to
// collection" row and closes it; and the reader's own panes come back.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";

const { createDeskTour } = await import("../src/scripts/desk/desk-tour.js");
const { freshState, getPlace, openThing, tabsOf } = await import("../src/lib/desk-study.mjs");
const { currentPanel, showPanel } = await import("../src/scripts/lit-panel.js");

const rect = (r) => () => ({ ...r, width: r.right - r.left, height: r.bottom - r.top, x: r.left, y: r.top });
const SCRIPTURE = { kind: "scripture" };

test("the collection cards mark the sidebar's Collections, then the verse menu's Add to collection, and leave nothing behind", async () => {
  resetDom();
  localStorage.clear();
  sessionStorage.clear();

  const panesBox = document.createElement("div");
  panesBox.getBoundingClientRect = rect({ left: 0, right: 1400, top: 100, bottom: 900 });
  document.body.append(panesBox);
  // Study's frame as sidebar.js and title-row.js draw it, in short.
  const sidebar = document.createElement("nav");
  sidebar.innerHTML = `<a href="/sheets/" data-tour="place-sheets">Sheets</a><a href="/collections/" data-tour="place-collections">Collections</a>
    <div class="desk-side__foot"><button type="button" data-tour="help">Help</button></div>`;
  const titleRow = document.createElement("div");
  document.body.append(titleRow, sidebar);

  // The reader's own panes: a new reader's, with Search opened beside the Notebook tab.
  const mine = openThing(freshState({ passage: "romans 8:1" }), SCRIPTURE, { kind: "search" });
  let state = mine;
  const bodies = new Map();
  const menuOpened = [];
  const drawn = [];

  // Each pane drawn as desk-page.js draws it: a row of tabs, and the open tab's body.
  function draw() {
    panesBox.replaceChildren();
    bodies.clear();
    const p = getPlace(state, SCRIPTURE);
    drawn.push(tabsOf(p).map((t) => t.tab.kind).join(" "));
    for (const pane of p.panes) {
      const section = document.createElement("section");
      const row = document.createElement("div");
      row.className = "desk-tabrow";
      const tabs = document.createElement("div");
      tabs.className = "kit-tabs desk-tabrow__tabs";
      for (const tab of pane.tabs) {
        const b = document.createElement("button");
        b.className = "kit-tab desk-tabrow__tab";
        b.dataset.tab = tab.id;
        b.textContent = tab.kind;
        tabs.append(b);
      }
      row.append(tabs);
      const body = document.createElement("div");
      body.getBoundingClientRect = rect({ left: 0, right: 700, top: 140, bottom: 880 });
      const open = pane.tabs.find((t) => t.id === pane.open);
      if (open?.kind === "lit") {
        body.innerHTML = `<p><sup class="vn" id="p1-romans-8-v1">1</sup> There is therefore now no condemnation.</p>`;
        const sup = body.querySelector("sup");
        sup.getBoundingClientRect = rect({ left: 20, right: 30, top: 200, bottom: 214 });
        // The verse menu as chapter-tools.js opens it, with Study's rows.
        sup.addEventListener("click", () => {
          const menu = document.createElement("div");
          menu.innerHTML = `<div class="lit-panel__row lit-flyout"><button type="button" class="lit-flyout__trigger">Add to sheet…</button></div>
            <div class="lit-panel__row lit-flyout"><button type="button" class="lit-flyout__trigger">Add to collection…</button></div>`;
          menuOpened.push(menu);
          showPanel(sup, menu, { pinned: true });
        });
        bodies.set(open.id, body);
      }
      section.append(row, body);
      panesBox.append(section);
    }
  }
  draw();

  let menusClosed = 0;
  const frozen = [];
  const tour = createDeskTour({
    canKeep: true,
    getState: () => state,
    setState: (next) => {
      state = next;
      draw();
    },
    freeze: (on) => frozen.push(on),
    reading: "john 1:1",
    panesBox,
    tabBody: (id) => bodies.get(id) ?? null,
    sidebar,
    titleRow,
    helpButton: sidebar.querySelector('[data-tour="help"]'),
    closeMenus: () => menusClosed++,
  });

  tour.start({ only: ["collections", "collect"] });
  await settle(30);
  const card = document.querySelector(".desk-tour");
  assert.ok(card, "the tour's card is up");
  assert.equal(menusClosed, 1, "the page's menus were put away first");

  // The tour runs on a new reader's panes, at the reader's passage, with tab
  // ids past the reader's own, so nothing of theirs is taken for it.
  const base = getPlace(state, SCRIPTURE);
  assert.deepEqual(base.panes.map((p) => p.tabs.map((t) => t.kind)), [["lit"], ["mine", "footnotes", "verse", "greek"]]);
  assert.equal(base.panes[0].tabs[0].at, "romans 8:1");
  const ours = tabsOf(getPlace(mine, SCRIPTURE)).map((t) => Number(t.tab.id.slice(1)));
  assert.ok(tabsOf(base).every((t) => Number(t.tab.id.slice(1)) > Math.max(...ours)));

  // Card 1: the sidebar's Collections, marked; its link goes to the help page.
  const title = () => card.querySelector(".desk-tour__title").textContent;
  assert.equal(title(), "Collections");
  const link = sidebar.querySelector('[data-tour="place-collections"]');
  assert.ok(link.classList.contains("desk-tour-target"));
  assert.ok(!sidebar.querySelector('[data-tour="place-sheets"]').classList.contains("desk-tour-target"));
  const more = card.querySelector(".desk-tour__more a");
  assert.equal(more.getAttribute("href"), "/study/help/#collections");
  assert.equal(more.target, "_blank");
  assert.equal(more.rel, "noopener noreferrer");

  // Card 2: the LIT tab's verse menu is open at its Add to collection row,
  // which is marked and not pressed.
  card.querySelector(".desk-tour__next").click();
  await settle(60);
  assert.equal(title(), "Adding to a collection");
  assert.equal(link.classList.contains("desk-tour-target"), false, "the last card's mark is gone");
  assert.equal(menuOpened.length, 1);
  assert.ok(currentPanel()?.el === menuOpened[0], "the verse menu is the panel open");
  const row = Array.from(menuOpened[0].querySelectorAll("button")).find((b) => b.textContent === "Add to collection…");
  assert.ok(row.classList.contains("desk-tour-target"));
  assert.ok(card.querySelector(".desk-tour__more").hidden, "this card links nowhere");

  // Done: the menu closed, the reader's own panes back, saving on again.
  card.querySelector(".desk-tour__next").click();
  await settle(30);
  assert.ok(!currentPanel(), "no panel open");
  assert.ok(state === mine, "the reader's own state, as it was");
  assert.equal(drawn.at(-1), "lit mine footnotes verse greek search");
  assert.deepEqual(frozen, [true, false]);
  // Nothing about collections was written: only the tour's seen list.
  assert.deepEqual(Object.keys(localStorage).sort(), ["lit-desk-page-tour"]);
});
