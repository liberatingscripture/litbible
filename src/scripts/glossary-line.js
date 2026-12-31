// src/scripts/glossary-line.js
//
// The glossary's line under the header (GlossaryLine.astro; GL-04 to GL-06,
// GL-09): "Learn / Glossary ▾ / trust". The contents line (contents-line.js)
// names the entry in view as the reader scrolls, steps from entry to entry
// with ‹ ›, opens and closes the list, and runs the page's "Back to top";
// this file adds the order switch at the top of the "Glossary ▾" list and of
// the rail beside the page (GlossaryOrder.astro), which reorders the page's
// entries, and both lists of them, by the LIT word or the traditional word.
// All of it is progressive enhancement: without this file the line names the
// page and the lists reach every entry.

import { contentsLine, partInView } from "./contents-line.js";

const line = document.querySelector("[data-gloss-line]");
const wrap = document.querySelector(".glossary-entries .entries-wrap");

if (line && wrap) {
  const names = JSON.parse(line.querySelector("[data-gloss-names]")?.textContent || "{}");
  const entries = () => Array.from(wrap.querySelectorAll(":scope > .entry"));
  const headings = () => entries().map((e) => e.querySelector(".entry-title")).filter(Boolean);

  // What the line calls an entry in view: its LIT word ("trust"), as the
  // entry's own headline says it, by the id its heading carries.
  const contents = contentsLine({
    line,
    headings,
    name: (heading) => names[heading.id] || "",
    top: document.querySelector("[data-line-top]"),
    title: document.getElementById("glossary-title"),
  });

  // ---- the order switch, in the line's list and in the rail ----
  const switches = Array.from(document.querySelectorAll("[data-gloss-order]"));
  const choices = switches.flatMap((s) => Array.from(s.querySelectorAll("[data-order]")));
  const lists = Array.from(document.querySelectorAll("[data-gloss-list]"));

  const setOrder = (order) => {
    // The entry being read stays where it is in the window: the order
    // changes around it.
    const inOrder = headings();
    const read = inOrder[partInView(inOrder)] ?? null;
    const before = read?.getBoundingClientRect().top;
    for (const c of choices) c.setAttribute("aria-pressed", String(c.dataset.order === order));
    for (const l of lists) l.hidden = l.dataset.glossList !== order;
    // data-sort-* hold the labels without a leading article (glossarySortKey),
    // so a plain compare files "The Adversary" under A.
    const key = order === "traditional" ? "sortTraditional" : "sortLit";
    entries()
      .sort((a, b) => a.dataset[key].localeCompare(b.dataset[key]))
      .forEach((e) => wrap.appendChild(e));
    if (read) window.scrollBy({ top: read.getBoundingClientRect().top - before, behavior: "instant" });
    window.dispatchEvent(new CustomEvent("glossary-reordered"));
    contents.update();
  };
  for (const c of choices) c.addEventListener("click", () => setOrder(c.dataset.order));

  for (const s of switches) s.hidden = false;
}
