// src/scripts/glossary-line.js
//
// The glossary's line under the header (GlossaryLine.astro; GL-04 to GL-06,
// GL-09): "Learn / Glossary ▾ / trust". The contents line (contents-line.js)
// names the entry in view as the reader scrolls, steps from entry to entry
// with ‹ ›, opens and closes the list, and runs the page's "Back to top";
// this file adds the order switch at the top of the "Glossary ▾" list, which
// reorders the page's entries by the LIT word or the traditional word. All of
// it is progressive enhancement: without this file the line names the page
// and the list reaches every entry.

import { contentsLine } from "./contents-line.js";

const line = document.querySelector("[data-gloss-line]");
const wrap = document.querySelector(".glossary-entries .entries-wrap");

if (line && wrap) {
  const names = JSON.parse(line.querySelector("[data-gloss-names]")?.textContent || "{}");
  const entries = () => Array.from(wrap.querySelectorAll(":scope > .entry"));

  // What the line calls an entry in view: its LIT word ("trust"), as the
  // entry's own headline says it, by the id its heading carries.
  const contents = contentsLine({
    line,
    headings: () => entries().map((e) => e.querySelector(".entry-title")).filter(Boolean),
    name: (heading) => names[heading.id] || "",
    top: document.querySelector("[data-line-top]"),
    title: document.getElementById("glossary-title"),
  });

  // ---- the order switch ----
  const orderBox = line.querySelector("[data-gloss-order]");
  const choices = Array.from(orderBox.querySelectorAll("[data-order]"));
  const lists = Array.from(line.querySelectorAll("[data-gloss-list]"));

  const setOrder = (order) => {
    for (const c of choices) c.setAttribute("aria-pressed", String(c.dataset.order === order));
    for (const l of lists) l.hidden = l.dataset.glossList !== order;
    // data-sort-* hold the labels without a leading article (glossarySortKey),
    // so a plain compare files "The Adversary" under A.
    const key = order === "traditional" ? "sortTraditional" : "sortLit";
    entries()
      .sort((a, b) => a.dataset[key].localeCompare(b.dataset[key]))
      .forEach((e) => wrap.appendChild(e));
    window.dispatchEvent(new CustomEvent("glossary-reordered"));
    contents.update();
  };
  for (const c of choices) c.addEventListener("click", () => setOrder(c.dataset.order));

  orderBox.hidden = false;
}
